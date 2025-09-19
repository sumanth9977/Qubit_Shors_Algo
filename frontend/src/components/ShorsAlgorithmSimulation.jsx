import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart } from 'recharts';
import { Info } from 'lucide-react';
import * as math from 'mathjs';

// Import your existing Bloch3D component
import Bloch3D from './Bloch3D';

// InfoTooltip Component
const InfoTooltip = ({ title, content, direction = 'left' }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        className="inline-flex items-center text-gray-500 hover:text-gray-700"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onClick={() => setIsVisible(!isVisible)}
      >
        <Info size={16} className="ml-1" />
      </button>
      
      {isVisible && (
        <div 
          className={`absolute top-6 w-64 bg-white border rounded-lg shadow-lg z-50 p-4 ${
            direction === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="font-medium text-gray-900 mb-1">{title}</div>
          <p className="text-gray-600 whitespace-normal">{content}</p>
        </div>
      )}
    </div>
  );
};

// Define step explanations
const stepExplanations = {
  'initialization': {
    title: 'Step 1: Prepare Quantum Registers',
    content: 'Initialize two quantum registers: an exponent register and a function register. All qubits start in the |0⟩ state.'
  },
  'hadamard': {
    title: 'Step 2: Create Superposition',
    content: 'Apply Hadamard gates to all qubits in the exponent register, creating a superposition of all possible input values simultaneously.'
  },
  'modularExp': {
    title: 'Step 3: Compute Function and Entangle',
    content: 'For every x in superposition, compute f(x) = a^x mod N and store the result in the function register. This entangles the two registers.'
  },
  'measurement': {
    title: 'Step 4: Measure Function Register',
    content: 'Measure the function register to get a random remainder. This creates a periodic "wave" in the exponent register with period r.'
  },
  'qft': {
    title: 'Step 5: Apply Quantum Fourier Transform',
    content: 'Apply QFT to the exponent register to convert the periodic pattern into peaks at frequencies related to the period.'
  },
  'finalMeasurement': {
    title: 'Step 6: Extract Period and Find Factors',
    content: 'Measure the exponent register to get a peak value, then use classical post-processing to extract the period and calculate factors.'
  }
};

// Function to generate detailed explanations based on algorithm configuration
const getDetailedStepExplanations = (algorithmConfig) => {
  const { N, a, period, exponentQubits, functionQubits, totalStates, peakSpacing } = algorithmConfig;
  
  if (N === 15) {
    // Keep original explanations for N=15
    return {
      'initialization': {
        title: 'Step 1: Prepare the Quantum Registers',
        content: `First, we need two sets of qubits (our "coins"):

**First Register (Input):** This register holds the value 'x'. To factor 15, we need enough qubits to represent numbers up to N² = 15² = 225. Since 2⁸ = 256, we'll use 8 qubits. We apply Hadamard gates to these 8 qubits, putting them into a massive superposition of all integers from 0 to 255 simultaneously.

**Second Register (Function Register):** This register will store the result of our function, f(x). To hold remainders up to 14, we need 4 qubits (since 2⁴ = 16). These are all initialized to the state |0⟩.

The quantum computer starts with all qubits in the |0⟩ state, representing a clean slate ready for quantum computation.`,
        keyPoints: [
          '8 qubits for exponent register (input values 0-255)',
          '4 qubits for function register (remainders 0-14)', 
          'All qubits initialized to |0⟩ state',
          'Registers prepared for superposition and entanglement'
        ]
      },
      'hadamard': {
        title: 'Step 2: Create Superposition with Hadamard Gates',
        content: `Now we apply Hadamard gates to all qubits in the first register (exponent register). This creates a quantum superposition where each qubit is in an equal combination of |0⟩ and |1⟩ states.

**What happens:** Each Hadamard gate transforms |0⟩ → (|0⟩ + |1⟩)/√2, creating a superposition. With 8 qubits, we get 2⁸ = 256 different combinations existing simultaneously.

**The result:** The first register now contains a superposition of all integers from 0 to 255 at the same time. This is the quantum parallelism that makes Shor's algorithm powerful - we can evaluate our function f(x) = 7ˣ mod 15 for all possible values of x simultaneously!

**Classical vs Quantum:** A classical computer would need to evaluate f(x) for each value sequentially, but quantum superposition allows us to process all values in parallel.

**Exponent Register Superposition:**

| Exponent ( x ) (Decimal) | f(x) = 7ˣ mod 15 |
|--------------------------|------------------|
| 1                        | f(1) = 7¹ mod 15 |
| 2                        | f(2) = 7² mod 15 |
| 3                        | f(3) = 7³ mod 15 |
| 4                        | f(4) = 7⁴ mod 15 |
| 5                        | f(5) = 7⁵ mod 15 |
| ...                      | ...              |
| 255                      | f(255) = 7²⁵⁵ mod 15 |`,
        keyPoints: [
          'Hadamard gates create equal superposition: |0⟩ + |1⟩',
          '8 qubits → 2⁸ = 256 simultaneous states',
          'Quantum parallelism enables simultaneous evaluation',
          'Function register remains in |0⟩ state for now'
        ]
      },
      'modularExp': {
        title: 'Step 3: Compute the Function and Entangle the Registers',
        content: `Now, we perform the core calculation. For every number 'x' in the superposition of the first register, the quantum computer calculates f(x) = 7ˣ mod 15 and stores the remainder in the second register.

**How the function register stores information:** It becomes a record of the remainders. For example:

| x | f(x) = 7ˣ mod 15 | Calculation | Second Register Stores |
|---|------------------|-------------|------------------------|
| 0 | f(0) = 7⁰ mod 15 = 1 | 7⁰ = 1 | |1⟩ |
| 1 | f(1) = 7¹ mod 15 = 7 | 7¹ = 7 | |7⟩ |
| 2 | f(2) = 7² mod 15 = 4 | 7² = 49 mod 15 = 4 | |4⟩ |
| 3 | f(3) = 7³ mod 15 = 13 | 7³ = 343 mod 15 = 13 | |13⟩ |
| 4 | f(4) = 7⁴ mod 15 = 1 | 7⁴ = 2401 mod 15 = 1 | |1⟩ |
| 5 | f(5) = 7⁵ mod 15 = 7 | 7⁵ = 16807 mod 15 = 7 | |7⟩ |
| 6 | f(6) = 7⁶ mod 15 = 4 | 7⁶ = 117649 mod 15 = 4 | |4⟩ |
| 7 | f(7) = 7⁷ mod 15 = 13 | 7⁷ = 823543 mod 15 = 13 | |13⟩ |

**Key insight:** This step entangles the two registers. The value in the first register is now linked to the remainder in the second. The function's output repeats every 4 steps (the period r=4), creating a repeating sequence of remainders: 1, 7, 4, 13, 1, 7, 4, 13, ...`,
        keyPoints: [
          'Computes f(x) = 7ˣ mod 15 for all x simultaneously',
          'Creates entanglement between input and output registers',
          'Period r=4 creates repeating pattern: 1, 7, 4, 13, ...',
          'Quantum parallelism evaluates 256 values at once'
        ]
      },
      'measurement': {
        title: 'Step 4: Measure the Second Register to Create the "Period Wave"',
        content: `This is the key step for creating the periodic pattern. We measure the second register. Because it's in a superposition of all possible remainders (1, 4, 7, 13), the measurement will randomly collapse to just one of them.

**Let's say we measure the remainder and get 4.**

This act of measurement changes the first register. It is no longer in a superposition of all numbers from 0 to 255. Instead, it is now in a new superposition consisting of only the 'x' values that produced the remainder 4.

f(x) = 7ˣ mod 15 = 4

This is true for x = 2, 6, 10, 14, 18, ...

**The "Period Wave":** The first register now holds a periodic superposition of states: |2⟩, |6⟩, |10⟩, |14⟩, and so on. Each of these states is separated by the period, r=4. This is the "period wave" – a clean, repeating signal where the distance between the peaks is the period we want to find.

**Why this works:** Quantum measurement has filtered out all the irrelevant states, leaving only those that share the same remainder, naturally revealing the period structure.`,
        keyPoints: [
          'Measurement collapses function register to single remainder',
          'First register becomes periodic superposition',
          'Only x values giving same remainder survive',
          'Period wave: states separated by r=4 (e.g., 2, 6, 10, 14, ...)'
        ]
      },
      'qft': {
        title: 'Step 5: Apply the Quantum Fourier Transform (QFT)',
        content: `We apply the QFT to the first register, which now holds our periodic superposition. The QFT is a mathematical tool that finds the frequencies present in a signal. In our case, the "signal" is the periodic list of numbers (2, 6, 10, 14...).

**How QFT reveals the period:** The QFT transforms this state, creating a new superposition where the amplitudes are sharply peaked at frequencies related to the period r=4. Since our register has 2⁸ = 256 possible values, the peaks will appear at multiples of 256/r = 256/4 = 64.

**Result:** This results in high probabilities for measuring the values 0, 64, 128, and 192.

**The interference pattern:** The QFT works by creating constructive interference at positions related to our period, while destructive interference cancels out other positions. This quantum interference is what makes the period detectable.

Here's how those peaks are represented in the 8-qubit register:

| Decimal | Binary | Pattern | Calculation |
|---------|--------|---------|-------------|
| 0 | 00000000 | HHHHHHHH | 0 |
| 64 | 01000000 | HTHHHHHH | 2⁶ = 64 |
| 128 | 10000000 | THHHHHHH | 2⁷ = 128 |
| 192 | 11000000 | TTHHHHHH | 2⁷ + 2⁶ = 192 |`,
        keyPoints: [
          'QFT finds frequencies in periodic signal',
          'Creates peaks at multiples of 256/4 = 64',
          'Constructive interference at period-related positions',
          'Expected measurement outcomes: 0, 64, 128, 192'
        ]
      },
      'finalMeasurement': {
        title: 'Step 6: Measure the First Register and Extract the Period',
        content: `Now, we measure the first register. Thanks to the QFT, we are very likely to get one of the four peak values. Let's say we measure and get 64.

**Classical Post-Processing to Find the Period:**
The final step is done on a classical computer. We take our measurement (64) and divide it by the total number of states (256):

Measurement / Total States = 64 / 256 = 1/4

The denominator of this fraction is our period, **r = 4**.

**Finding the factors of 15:**
Now that we have the period, we can find the factors of 15:

1. Calculate g^(r/2) - 1 = 7^(4/2) - 1 = 7² - 1 = 48
2. Calculate g^(r/2) + 1 = 7^(4/2) + 1 = 7² + 1 = 50  
3. Find the greatest common divisor (GCD) of these numbers with N=15:
   • gcd(48, 15) = 3
   • gcd(50, 15) = 5

**And there we have it! The prime factors of 15 are 3 and 5.**

**Why this works:** The period of the function f(x) = aˣ mod N contains information about the factors of N. By finding this period using quantum interference, we can extract the factors using classical mathematical techniques.`,
        keyPoints: [
          'Measure first register to get peak value (e.g., 64)',
          'Classical fraction: 64/256 = 1/4 reveals period r=4',
          'Calculate gcd(7²±1, 15) = gcd(48,15), gcd(50,15)',
          'Final factors: 3 and 5, since 3 × 5 = 15'
        ]
      }
    };
  } else if (N === 77) {
    // Fixed explanations for N=77 using a=8, r=10
    return {
      'initialization': {
        title: 'Step 1: Prepare the Quantum Registers',
        content: `First, we need two sets of qubits (our "quantum coins"):

**Exponent Register (Input):** This register holds the value 'x'. To factor 77, we need enough qubits to represent numbers up to N² = 77² = 5929. Since 2¹³ = 8192 ≥ 5929, we use 13 qubits. These qubits are initialized to |0⟩, ready for superposition.

**Function Register (Output):** This register stores the result of our function, f(x) = 8ˣ mod 77, which produces remainders up to 76. Since 2⁷ = 128 ≥ 76, we use 7 qubits, all initialized to |0⟩.

The quantum computer starts with all qubits in the |0⟩ state, setting the stage for quantum computation.`,
        keyPoints: [
          '13 qubits for exponent register (represents 0 to 8191)',
          '7 qubits for function register (holds remainders 0 to 76)',
          'All qubits initialized to |0⟩ state',
          'Prepares registers for superposition and function evaluation'
        ]
      },
      'hadamard': {
        title: 'Step 2: Create Superposition with Hadamard Gates',
        content: `We apply Hadamard gates to all 13 qubits in the exponent register, creating a superposition where each qubit is in an equal mix of |0⟩ and |1⟩ states.

**What happens:** A Hadamard gate transforms |0⟩ → (|0⟩ + |1⟩)/√2. With 13 qubits, this creates a superposition of 2¹³ = 8192 states, representing all integers from 0 to 8191 simultaneously.

**Result:** The exponent register now holds all possible inputs for our function f(x) = 8ˣ mod 77, enabling quantum parallelism. The function register remains at |0⟩ for now.

**Classical vs Quantum:** A classical computer would compute f(x) for each x sequentially, while quantum superposition evaluates all inputs at once.

**Exponent Register Superposition:**

| Exponent (x) | f(x) = 8ˣ mod 77 |
|--------------|------------------|
| 0            | f(0) = 8⁰ mod 77 = 1 |
| 1            | f(1) = 8¹ mod 77 = 8 |
| 2            | f(2) = 8² mod 77 = 64 |
| 3            | f(3) = 8³ mod 77 = 50 |
| 4            | f(4) = 8⁴ mod 77 = 15 |
| ...          | ...              |
| 8191         | f(8191) = 8⁸¹⁹¹ mod 77 |`,
        keyPoints: [
          'Hadamard gates create superposition: |0⟩ → (|0⟩ + |1⟩)/√2',
          '13 qubits yield 8192 simultaneous states (0 to 8191)',
          'Enables parallel evaluation of f(x) = 8ˣ mod 77',
          'Function register remains |0⟩'
        ]
      },
      'modularExp': {
        title: 'Step 3: Compute the Function and Entangle Registers',
        content: `For each x in the exponent register's superposition (0 to 8191), we compute f(x) = 8ˣ mod 77 and store the result in the function register.

**Function Register Output:** The function register captures remainders. The function has period r = 10, as 8¹⁰ mod 77 = 1. Here's the periodic pattern:

| x   | f(x) = 8ˣ mod 77 | Calculation       | Function Register |
|-----|------------------|-------------------|-------------------|
| 0   | 1                | 8⁰ mod 77 = 1     | |1⟩               |
| 1   | 8                | 8¹ mod 77 = 8     | |8⟩               |
| 2   | 64               | 8² mod 77 = 64    | |64⟩              |
| 3   | 50               | 8³ mod 77 = 50    | |50⟩              |
| 4   | 15               | 8⁴ mod 77 = 15    | |15⟩              |
| 5   | 43               | 8⁵ mod 77 = 43    | |43⟩              |
| 6   | 36               | 8⁶ mod 77 = 36    | |36⟩              |
| 7   | 57               | 8⁷ mod 77 = 57    | |57⟩              |
| 8   | 71               | 8⁸ mod 77 = 71    | |71⟩              |
| 9   | 29               | 8⁹ mod 77 = 29    | |29⟩              |
| 10  | 1                | 8¹⁰ mod 77 = 1    | |1⟩               |

**Periodicity:** The sequence repeats every 10 steps: 1, 8, 64, 50, 15, 43, 36, 57, 71, 29, 1, ...

**Entanglement:** This step entangles the exponent and function registers, linking each x to its corresponding f(x).`,
        keyPoints: [
          'Computes f(x) = 8ˣ mod 77 for all x in superposition',
          'Entangles exponent and function registers',
          'Period r = 10: sequence repeats (1, 8, 64, 50, 15, 43, 36, 57, 71, 29, 1, ...)',
          'Quantum parallelism evaluates 8192 values simultaneously'
        ]
      },
      'measurement': {
        title: 'Step 4: Measure the Function Register',
        content: `We measure the function register, which is in a superposition of remainders (e.g., 1, 8, 64, 50, 15, 43, 36, 57, 71, 29). This collapses it to a single remainder, say 1.

**Effect on Exponent Register:** Measuring the function register filters the exponent register to a superposition of only those x values where f(x) = 1. For f(x) = 8ˣ mod 77 = 1, this occurs at x = 0, 10, 20, 30, ...

**Periodic Superposition:** The exponent register now holds a periodic "wave" of states: |0⟩, |10⟩, |20⟩, |30⟩, ..., with peaks separated by the period r = 10.

**Why it works:** Measurement collapses the entangled state, leaving only x values that produce the same remainder, revealing the periodic structure we need to find r.`,
        keyPoints: [
          'Function register collapses to a single remainder (e.g., 1)',
          'Exponent register becomes periodic: x = 0, 10, 20, 30, ...',
          'Period r = 10 determines the spacing of surviving states',
          'Sets up the periodic signal for QFT'
        ]
      },
      'qft': {
        title: 'Step 5: Apply Quantum Fourier Transform (QFT)',
        content: `We apply the QFT to the exponent register, which holds a periodic superposition (x = 0, 10, 20, ...). The QFT transforms this into a frequency domain, producing peaks at multiples of 8192/r = 8192/10 = 819.2.

**Resulting Peaks:** The QFT creates high-probability amplitudes at values like 0, 819, 1638, 2457, 3276, 4095, 4914, 5733, 6552, 7371, ..., corresponding to frequencies related to the period r = 10.

**Interference:** QFT uses quantum interference to amplify states corresponding to the period while canceling others. The peaks appear at multiples of 8192/10.

**Peak Values:**

| Decimal | Binary             | Calculation                     |
|---------|--------------------|---------------------------------|
| 0       | 0000000000000     | 0                               |
| 819     | 001100110011      | 2⁹ + 2⁸ + 2⁵ + 2⁴ + 2¹ + 2⁰ = 819 |
| 1638    | 011001100110      | 2¹⁰ + 2⁹ + 2⁶ + 2⁵ + 2² + 2¹ = 1638 |
| 2457    | 100110011001      | 2¹¹ + 2⁸ + 2⁷ + 2⁴ + 2³ + 2⁰ = 2457 |
| 3276    | 110011001100      | 2¹¹ + 2¹⁰ + 2⁷ + 2⁶ + 2³ + 2² = 3276 |
| 4095    | 111111111111      | 2¹¹ + 2¹⁰ + ... + 2⁰ = 4095    |

**Outcome:** Measuring the exponent register will likely yield one of these peak values, which we use to find r.`,
        keyPoints: [
          'QFT transforms periodic superposition into frequency domain',
          'Peaks at multiples of 8192/10 ≈ 819.2 (e.g., 0, 819, 1638, 2457, 3276, ...)',
          'Quantum interference amplifies period-related states',
          'Prepares for final measurement to extract period'
        ]
      },
      'finalMeasurement': {
        title: 'Step 6: Measure and Extract Factors',
        content: `We measure the exponent register, obtaining a peak value, say 819.

**Extracting the Period:**
- Divide the measured value by the total states: 819/8192 = 1/10.
- The fraction 1/10 directly gives the period, r = 10. Alternatively, the continued fractions algorithm on 819/8192 confirms r = 10.

**Finding Factors:**
Since r = 10 is even, we compute:
1. a^(r/2) - 1 = 8^(10/2) - 1 = 8⁵ - 1 = 32768 - 1 = 32767
2. a^(r/2) + 1 = 8^(10/2) + 1 = 8⁵ + 1 = 32768 + 1 = 32769
3. Compute GCD with N = 77:
   - gcd(32767, 77) = 7
   - gcd(32769, 77) = 11

**Result:** The factors of 77 are 7 and 11, since 7 × 11 = 77.

**Why it works:** The period r encodes information about the factors, and the GCD reveals them through classical computation.`,
        keyPoints: [
          'Measure exponent register to get a peak (e.g., 819)',
          'Fraction 819/8192 = 1/10 gives period r = 10',
          'Compute gcd(8⁵ - 1, 77) = 7 and gcd(8⁵ + 1, 77) = 11',
          'Factors of 77 are 7 and 11'
        ]
      }
    };
  }
  
  return {};
};

// Step Explanation Component
const StepExplanation = ({ step, isActive }) => {
  const { title, content } = stepExplanations[step] || {
    title: 'Unknown Step',
    content: 'No explanation available for this step.'
  };

  return (
    <div className={`border rounded-lg p-4 ${isActive ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
      <h3 className={`font-medium ${isActive ? 'text-blue-800' : 'text-gray-700'}`}>{title}</h3>
      <p className={`mt-2 text-sm ${isActive ? 'text-blue-600' : 'text-gray-600'}`}>{content}</p>
    </div>
  );
};

// Detailed Step Explanation Component
const DetailedStepExplanation = ({ 
  currentStep, 
  algorithmConfig, 
  algorithmSteps, 
  onStepChange, 
  isSimulating 
}) => {
  const detailedStepExplanations = getDetailedStepExplanations(algorithmConfig);
  const stepData = detailedStepExplanations[currentStep];
  
  const currentIndex = algorithmSteps.indexOf(currentStep);
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex < algorithmSteps.length - 1;
  
  const handlePrevious = () => {
    if (canGoBack && onStepChange) {
      const previousStep = algorithmSteps[currentIndex - 1];
      onStepChange(previousStep);
    }
  };
  
  const handleNext = () => {
    if (canGoForward && onStepChange) {
      const nextStep = algorithmSteps[currentIndex + 1];
      onStepChange(nextStep);
    }
  };
  
  if (!stepData) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Step Details</h3>
        <p className="text-gray-600">Select a step to see detailed explanation.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border shadow-sm">
      <div className="flex justify-between items-start mb-4 border-b pb-2">
        <h3 className="text-lg font-semibold text-indigo-800">
          {stepData.title}
        </h3>
        
        {/* Navigation buttons for detailed explanations */}
        <div className="flex gap-2">
          <button
            onClick={handlePrevious}
            disabled={!canGoBack || isSimulating}
            className={`px-3 py-1 text-sm rounded ${
              !canGoBack || isSimulating
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
            }`}
            title="Previous step explanation"
          >
            ← Prev
          </button>
          <button
            onClick={handleNext}
            disabled={!canGoForward || isSimulating}
            className={`px-3 py-1 text-sm rounded ${
              !canGoForward || isSimulating
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
            }`}
            title="Next step explanation"
          >
            Next →
          </button>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Main content */}
        <div className="text-gray-700 leading-relaxed">
          {stepData.content.split('\n\n').map((paragraph, index) => {
            if (paragraph.trim().startsWith('**') && paragraph.trim().endsWith('**')) {
              return (
                <h4 key={index} className="font-semibold text-gray-800 mt-4 mb-2">
                  {paragraph.replace(/\*\*/g, '')}
                </h4>
              );
            } else if (paragraph.includes('•')) {
              return (
                <div key={index} className="space-y-1">
                  {paragraph.split('\n').map((line, lineIndex) => {
                    if (line.trim().startsWith('•')) {
                      return (
                        <div key={lineIndex} className="flex items-start space-x-2 ml-4">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span className="text-gray-700">{line.replace('•', '').trim()}</span>
                        </div>
                      );
                    } else if (line.trim()) {
                      return (
                        <p key={lineIndex} className="text-gray-700">
                          {line}
                        </p>
                      );
                    }
                    return null;
                  })}
                </div>
              );
            } else if (paragraph.includes('|')) {
              // Handle table formatting
              const lines = paragraph.split('\n').filter(line => line.trim());
              if (lines.length > 1 && lines[0].includes('|')) {
                return (
                  <div key={index} className="overflow-x-auto">
                    <table className="min-w-full bg-gray-50 border border-gray-200 rounded-lg">
                      <thead>
                        <tr className="bg-gray-100">
                          {lines[0].split('|').slice(1, -1).map((header, i) => (
                            <th key={i} className="px-4 py-2 text-left font-medium text-gray-700 border-b">
                              {header.trim()}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {lines.slice(2).map((row, rowIndex) => (
                          <tr key={rowIndex} className="border-b">
                            {row.split('|').slice(1, -1).map((cell, cellIndex) => (
                              <td key={cellIndex} className="px-4 py-2 text-gray-700 font-mono text-sm">
                                {cell.trim()}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
            }
            
            return (
              <p key={index} className="text-gray-700">
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* Key Points */}
        {stepData.keyPoints && (
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
            <h4 className="font-semibold text-indigo-800 mb-3 flex items-center">
              <span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span>
              Key Points
            </h4>
            <ul className="space-y-2">
              {stepData.keyPoints.map((point, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-2 flex-shrink-0"></span>
                  <span className="text-indigo-700 text-sm">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

// FIXED Wave Pattern Component
const WavePatternGraph = ({ data, period, highlightValue = null, qftComplete = false, qftSubstep = 0, totalQftSubsteps = 20, qubitStates = [], algorithmConfig }) => {
    if (!data || data.length === 0) {
      return (
        <div className="h-64 mt-4 flex items-center justify-center bg-gray-50 border rounded-lg">
          <p className="text-gray-500">No data available for visualization</p>
        </div>
      );
    }
    
    // FIXED: Dynamic sampling based on totalStates and ensuring peak visibility
    const totalStates = algorithmConfig.totalStates;
    const maxDisplayPoints = 128; // Maximum points to display for performance
    
    let sampledData;
    if (totalStates <= maxDisplayPoints) {
      // Small dataset: show all points
      sampledData = data;
    } else {
      // Large dataset: smart sampling
      const samplingRate = Math.ceil(totalStates / maxDisplayPoints);
      
      // Start with regular sampling
      const regularSampled = data.filter((_, index) => index % samplingRate === 0);
      
      // Ensure all peaks are included
      const peakIndices = new Set();
      algorithmConfig.peaks.forEach(peakPos => {
        // Include peak position and nearby points
        for (let offset = -4; offset <= 4; offset++) {
          const index = peakPos + offset;
          if (index >= 0 && index < totalStates) {
            peakIndices.add(index);
          }
        }
      });
      
      // Add peak data points
      const peakData = data.filter((_, index) => peakIndices.has(index));
      
      // Combine and sort
      const combinedData = [...regularSampled, ...peakData];
      const uniqueData = combinedData.filter((item, index, self) => 
        index === self.findIndex(t => t.x === item.x)
      );
      
      sampledData = uniqueData.sort((a, b) => a.x - b.x);
    }
    
    // FIXED: Use algorithmConfig.peaks directly instead of calculating from hardcoded values
    const peakPositions = algorithmConfig.peaks || [];
    
    const completionPercentage = (qftSubstep / (totalQftSubsteps - 1)) * 100;
    
    const createQubitLines = () => {
      const qubitLines = [];
      const numQubits = algorithmConfig.exponentQubits; // Show all exponent qubits
      
      for (let qubit = 0; qubit < numQubits; qubit++) {
        const qubitData = [];
        const frequency = Math.pow(2, numQubits - 1 - qubit); 
        const phaseOffset = (qubit * Math.PI) / 4;
        
        let qubitTransformFactor = 0;
        
        if (qftSubstep >= 1) {
          if (qubit < 3) {
            qubitTransformFactor = Math.min(qftSubstep / 7, 1);
          }
          else if (qubit < 6 && qftSubstep >= 8) {
            qubitTransformFactor = Math.min((qftSubstep - 7) / 7, 1);
          }
          else if (qftSubstep >= 15) {
            qubitTransformFactor = Math.min((qftSubstep - 14) / 6, 1);
          }
        }
        
        for (let i = 0; i < sampledData.length; i++) {
          const x = sampledData[i].x;
          let baseValue = 0.05;
          
          if (qubitTransformFactor > 0) {
            const developingPattern = 0.15 * Math.sin(
              (x * frequency * Math.PI) / totalStates + 
              phaseOffset * qubitTransformFactor
            );
            
            let peakEnhancement = 0;
            if (qubitTransformFactor > 0.5) {
              const qubitPeakSpacing = totalStates / frequency;
              
              for (let p = 0; p < frequency; p++) {
                const peakPos = p * qubitPeakSpacing;
                const distance = Math.min(
                  Math.abs(x - peakPos),
                  Math.abs(x - peakPos - totalStates),
                  Math.abs(x - peakPos + totalStates)
                );
                
                if (distance < 16) {
                  peakEnhancement = 0.1 * (1 - distance/16) * qubitTransformFactor;
                  break;
                }
              }
            }
            
            baseValue += developingPattern * qubitTransformFactor + peakEnhancement;
          }
          
          const value = Math.max(baseValue, 0);
          
          qubitData.push({
            x: x,
            value: value
          });
        }
        
        qubitLines.push({
          id: `qubit${qubit}`,
          name: `Q${qubit}`,
          color: `hsl(${qubit * 45}, 100%, 40%)`,
          data: qubitData
        });
      }
      
      return qubitLines;
    };
    
    const qubitLines = createQubitLines();
    
    // FIXED: Dynamic tick calculation based on totalStates
    const generateXAxisTicks = () => {
      const maxTicks = 16;
      const interval = Math.ceil(totalStates / maxTicks);
      const ticks = [];
      for (let i = 0; i <= totalStates; i += interval) {
        ticks.push(i);
      }
      return ticks;
    };
      
    return (
      <div className="mt-4">
        {!qftComplete && qftSubstep < totalQftSubsteps - 1 && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium text-gray-700">QFT Progress</span>
              <span className="text-sm text-gray-500">{qftSubstep + 1} of {totalQftSubsteps} steps</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>
        )}
  
        <div className="h-96">
          <h4 className="font-medium text-gray-700 mb-2">
            Amplitude Distribution
            {!qftComplete && qftSubstep < totalQftSubsteps - 1 && (
              <span className="ml-2 text-sm text-blue-600 font-normal">
                (Emerging pattern - step {qftSubstep + 1}/{totalQftSubsteps})
              </span>
            )}
          </h4>
          <div className="text-sm font-medium text-gray-700 mb-2">
            Individual qubit state contributions:
          </div>
          
          <div className="flex flex-wrap gap-3 mb-2 bg-gray-50 p-1 rounded">
            {qubitLines.map((line) => (
              <div 
                key={`legend-${line.id}`}
                className="flex items-center text-sm"
              >
                <div 
                  className="w-8 h-2 mr-1 rounded-sm" 
                  style={{ backgroundColor: line.color }}
                ></div>
                <span>{line.name}</span>
              </div>
            ))}
          </div>
          
          <ResponsiveContainer width="100%" height="80%">
            <ComposedChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number"
                dataKey="x"
                domain={[0, totalStates - 1]}
                allowDataOverflow={true}
                ticks={generateXAxisTicks()}
                label={{ value: 'Measurement Outcomes', position: 'bottom' }}
              />
              <YAxis 
                label={{ value: 'Probability', angle: -90, position: 'left' }}
                domain={[0, 'auto']}
              />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'probability') return [value.toFixed(4), 'Amplitude'];
                  if (name.startsWith('Q')) return [value.toFixed(3), `${name} state`];
                  return [value, name];
                }}
                labelFormatter={(label) => `Position: ${label}`}
              />
  
              {qubitLines.map((line) => (
                <Line 
                  key={line.id}
                  data={line.data}
                  dataKey="value"
                  name={line.name}
                  stroke={line.color}
                  strokeWidth={1}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 1 }}
                />
              ))}
              
              <Bar 
                dataKey="probability" 
                data={sampledData}
                fill={(entry) => {
                  if (entry.x === highlightValue) return '#ef4444';
                  if (peakPositions.some(pos => Math.abs(entry.x - pos) < 8)) return '#1e40af';
                  return 'rgba(79, 70, 229, 0.3)';
                }}
                isAnimationActive={true}
                animationDuration={1000}
                name="probability"
              />
              
              <Line 
                type="monotone" 
                dataKey="probability"
                data={sampledData}
                name="Amplitude"
                stroke="#ef4444"
                strokeWidth={3}
                dot={(dataPoint) => {
                  const highlight = dataPoint.payload.x === highlightValue;
                  const isPeak = peakPositions.some(pos => Math.abs(dataPoint.payload.x - pos) < 8);
                  
                  if (highlight) {
                    return (
                      <circle 
                        cx={dataPoint.cx} 
                        cy={dataPoint.cy} 
                        r={6} 
                        fill="#ef4444" 
                        stroke="white"
                        strokeWidth={2}
                      />
                    );
                  } else if (isPeak) {
                    return (
                      <circle 
                        cx={dataPoint.cx} 
                        cy={dataPoint.cy} 
                        r={4} 
                        fill="#1e40af" 
                        stroke="white"
                        strokeWidth={1}
                      />
                    );
                  }
                  
                  return null;
                }}
                isAnimationActive={true}
                animationDuration={1000}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        
        {period && (
          <div className="text-center text-sm text-indigo-600 mt-6 border-t pt-3">
            <strong>Period detected: r = {period}</strong> 
            <br/>
            <div className="mt-1 text-xs max-w-full overflow-hidden text-ellipsis">
              Expected peaks at positions: {peakPositions.slice(0, 8).join(', ')}
              {peakPositions.length > 8 && '...'}
            </div>
            {!qftComplete && qftSubstep < totalQftSubsteps - 1 && (
              <p className="text-blue-500 mt-1">
                Pattern will become clearer as QFT steps progress
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

// Helper Functions
const formatComplex = (num) => {
  if (!num) return '0';
  if (typeof num === 'number') return num.toFixed(2);
  return `${num.real.toFixed(2)}${num.imag >= 0 ? '+' : ''}${num.imag.toFixed(2)}i`;
};

// Main Component
const ShorsAlgorithmSimulation = () => {
  // Number selection and algorithm configuration
  const [numberToFactor, setNumberToFactor] = useState(15);
  const [algorithmConfig, setAlgorithmConfig] = useState({
    N: 15,
    a: 7,
    period: 4,
    exponentQubits: 8,
    functionQubits: 4,
    totalStates: 256,
    peakSpacing: 64,
    peaks: [0, 64, 128, 192]
  });

  // Algorithm state
  const [currentStep, setCurrentStep] = useState('initialization');
  const [isSimulating, setIsSimulating] = useState(false);
  const [qubitStates, setQubitStates] = useState([]);
  const [waveFunctionData, setWaveFunctionData] = useState([]);
  const [detectedPeriod, setDetectedPeriod] = useState(null);
  const [measurementResult, setMeasurementResult] = useState(null);
  const [factors, setFactors] = useState([]);
  
  // QFT substep state
  const [qftSubstep, setQftSubstep] = useState(0);
  const [qftRunning, setQftRunning] = useState(false);
  const [qftAnimationSpeed, setQftAnimationSpeed] = useState(1000);
  const totalQftSubsteps = 20;

  // QFT explanation for each substep
  const qftExplanations = [
    "Starting QFT: Each qubit will undergo a series of rotations",
    "Applying Hadamard gate to first qubit",
    "Controlled phase rotation between qubits 0 and 1",
    "Controlled phase rotation between qubits 0 and 2",
    "Controlled phase rotation between qubits 0 and 3",
    "Controlled phase rotation between qubits 0 and 4",
    "Controlled phase rotation between qubits 0 and 5",
    "Controlled phase rotation between qubits 0 and 6",
    "Controlled phase rotation between qubits 0 and 7",
    "Applying Hadamard gate to second qubit",
    "Controlled phase rotation between qubits 1 and 2",
    "Controlled phase rotation between qubits 1 and 3",
    "Controlled phase rotation between qubits 1 and 4",
    "Controlled phase rotation between qubits 1 and 5",
    "Controlled phase rotation between qubits 1 and 6",
    "Controlled phase rotation between qubits 1 and 7",
    "Continuing controlled rotations between remaining qubits...",
    "Applying final Hadamard gates to remaining qubits",
    "Assembling interference pattern from phase alignments",
    "QFT complete: Interference pattern now reveals period"
  ];
  
  // Steps in order
  const algorithmSteps = [
    'initialization',
    'hadamard',
    'modularExp',
    'measurement',
    'qft',
    'finalMeasurement'
  ];

  // FIXED: Update algorithm configuration when number changes
  useEffect(() => {
    if (numberToFactor === 15) {
      setAlgorithmConfig({
        N: 15,
        a: 7,
        period: 4,
        exponentQubits: 8,
        functionQubits: 4,
        totalStates: 256,
        peakSpacing: 64,
        peaks: [0, 64, 128, 192]
      });
    } else if (numberToFactor === 77) {
      // FIXED: Consistent parameters for N=77 (a=8, period=10)
      setAlgorithmConfig({
        N: 77,
        a: 8,
        period: 10,
        exponentQubits: 13,
        functionQubits: 7,
        totalStates: 8192,
        peakSpacing: 819.2,
        peaks: [0, 819, 1638, 2457, 3276, 4095, 4914, 5733, 6552, 7371]
      });
    }
  }, [numberToFactor]);
  
  // Get next step
  const getNextStep = useCallback((currentStep) => {
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex < algorithmSteps.length - 1) {
      return algorithmSteps[currentIndex + 1];
    }
    return currentStep;
  }, [algorithmSteps]);

  // Get previous step
  const getPreviousStep = useCallback((currentStep) => {
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex > 0) {
      return algorithmSteps[currentIndex - 1];
    }
    return currentStep;
  }, [algorithmSteps]);
  
  // Reset simulation
  const resetSimulation = useCallback(() => {
    setCurrentStep('initialization');
    setQubitStates(initializeRegister(algorithmConfig.exponentQubits + algorithmConfig.functionQubits));
    setWaveFunctionData([]);
    setDetectedPeriod(null);
    setMeasurementResult(null);
    setFactors([]);
    setIsSimulating(false);
    setQftSubstep(0);
    setQftRunning(false);
  }, [algorithmConfig]);
  
  // FIXED: Generate wave function data with proper peak positioning
  const generateWaveFunction = useCallback((period = algorithmConfig.period, amplitudeScale = 1.0) => {
    const totalStates = algorithmConfig.totalStates;
    const peakSpacing = totalStates / period;
    const peakPositions = [];
    
    // Generate correct peak positions
    for (let i = 0; i < period; i++) {
      const position = Math.round(i * peakSpacing);
      if (position < totalStates) {
        peakPositions.push(position);
      }
    }
    
    const data = Array.from({ length: totalStates }, (_, i) => {
      let probability = 0.005; // Base noise level
      
      // Add peaks at correct positions
      for (const peakPos of peakPositions) {
        const distance = Math.min(
          Math.abs(i - peakPos),
          Math.abs(i - peakPos - totalStates),
          Math.abs(i - peakPos + totalStates)
        );
        
        if (distance < 16) {
          probability += amplitudeScale * 0.8 * Math.exp(-0.1 * distance * distance);
        }
      }
      
      // Add small random noise
      probability += 0.002 * Math.random();
      
      return {
        x: i,
        probability: probability
      };
    });
    
    setWaveFunctionData(data);
    return data;
  }, [algorithmConfig]);
  
  // Initialize qubit states for a register
  const initializeRegister = useCallback((numQubits) => {
    return Array.from({ length: numQubits }, () => ({
      alpha: { real: 1, imag: 0 },
      beta: { real: 0, imag: 0 }
    }));
  }, []);
  
  // Simulate Hadamard gates on exponent register
  const simulateHadamard = useCallback(() => {
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      for (let i = 0; i < algorithmConfig.exponentQubits; i++) {
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
  }, [algorithmConfig.exponentQubits]);
  
  // Simulate modular exponentiation f(x) = a^x mod N
  const simulateModularExponentiation = useCallback(() => {
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      for (let i = algorithmConfig.exponentQubits; i < algorithmConfig.exponentQubits + algorithmConfig.functionQubits; i++) {
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
  }, [algorithmConfig]);
  
  // Simulate measurement of function register
  const simulateRegisterMeasurement = useCallback(() => {
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      for (let i = algorithmConfig.exponentQubits; i < algorithmConfig.exponentQubits + algorithmConfig.functionQubits; i++) {
        const measureTo0 = Math.random() < 0.5;
        newStates[i] = measureTo0 
          ? { alpha: { real: 1, imag: 0 }, beta: { real: 0, imag: 0 } }
          : { alpha: { real: 0, imag: 0 }, beta: { real: 1, imag: 0 } };
      }
      
      return newStates;
    });
  }, [algorithmConfig]);
  
  // Simulate Quantum Fourier Transform on exponent register
  const simulateQFT = useCallback(() => {
    setQftSubstep(0);
    setCurrentStep('qft');
    
    const period = algorithmConfig.period;
    setDetectedPeriod(period);
    
    const waveData = generateWaveFunction(period);
    setQftRunning(false);
  }, [algorithmConfig, generateWaveFunction]);
  
  // Function to step through QFT manually
  const stepQFT = useCallback(() => {
    if (qftSubstep >= totalQftSubsteps - 1) {
      const period = algorithmConfig.period;
      const waveData = generateWaveFunction(period);
      setWaveFunctionData(waveData);
      return;
    }
    
    setQftSubstep(prev => {
      const nextStep = prev + 1;
      
      setQubitStates(prevStates => {
        const newStates = [...prevStates];
        
        if (nextStep === 1) {
          newStates[0] = {
            alpha: { real: 1/Math.sqrt(2), imag: 0 },
            beta: { real: 1/Math.sqrt(2), imag: 0 }
          };
        } else if (nextStep >= 2 && nextStep <= 8) {
          const targetQubit = nextStep - 1;
          const angle = (nextStep - 1) * 45;
          if (targetQubit < algorithmConfig.exponentQubits) {
            newStates[targetQubit] = {
              alpha: { 
                real: Math.cos(angle * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin(angle * Math.PI/180) / Math.sqrt(2) 
              },
              beta: { 
                real: Math.cos((angle + 180) * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin((angle + 180) * Math.PI/180) / Math.sqrt(2) 
              }
            };
          }
        } else if (nextStep === 9) {
          newStates[1] = {
            alpha: { real: 1/Math.sqrt(2), imag: 0 },
            beta: { real: 1/Math.sqrt(2), imag: 0 }
          };
        } else if (nextStep >= 10 && nextStep <= 16) {
          const targetQubit = nextStep - 8;
          const angle = (nextStep - 9) * 45;
          if (targetQubit < algorithmConfig.exponentQubits) {
            newStates[targetQubit] = {
              alpha: { 
                real: Math.cos(angle * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin(angle * Math.PI/180) / Math.sqrt(2) 
              },
              beta: { 
                real: Math.cos((angle + 180) * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin((angle + 180) * Math.PI/180) / Math.sqrt(2) 
              }
            };
          }
        } else if (nextStep === 17) {
          for (let i = 2; i < algorithmConfig.exponentQubits - 1; i++) {
            const angle = i * 36;
            newStates[i] = {
              alpha: { 
                real: Math.cos(angle * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin(angle * Math.PI/180) / Math.sqrt(2) 
              },
              beta: { 
                real: Math.cos((angle + 180) * Math.PI/180) / Math.sqrt(2), 
                imag: Math.sin((angle + 180) * Math.PI/180) / Math.sqrt(2) 
              }
            };
          }
        } else if (nextStep === 18) {
          for (let i = 2; i < algorithmConfig.exponentQubits; i++) {
            newStates[i] = {
              alpha: { real: 1/Math.sqrt(2), imag: 0 },
              beta: { real: 1/Math.sqrt(2), imag: 0 }
            };
          }
        }
        
        return newStates;
      });
      
      const completionRatio = nextStep / totalQftSubsteps;
      const period = algorithmConfig.period;
      
      if (nextStep < 5) {
        setWaveFunctionData(generateWaveFunction(period, 0.1 * completionRatio));
      } else if (nextStep < 10) {
        setWaveFunctionData(generateWaveFunction(period, 0.3 * completionRatio));
      } else if (nextStep < 15) {
        setWaveFunctionData(generateWaveFunction(period, 0.6 * completionRatio));
      } else if (nextStep < 19) {
        setWaveFunctionData(generateWaveFunction(period, 0.8 * completionRatio));
      } else {
        setWaveFunctionData(generateWaveFunction(period, 1.0));
      }
      
      return nextStep;
    });
  }, [qftSubstep, totalQftSubsteps, algorithmConfig, generateWaveFunction]);
  
  // Function to play QFT animation automatically
  const playQFT = useCallback(() => {
    if (qftRunning) return;
    
    setQftRunning(true);
    
    const timer = setInterval(() => {
      setQftSubstep(prev => {
        if (prev >= totalQftSubsteps - 1) {
          clearInterval(timer);
          setQftRunning(false);
          return prev;
        }
        
        stepQFT();
        return prev + 1;
      });
    }, qftAnimationSpeed);
    
    return () => clearInterval(timer);
  }, [qftRunning, qftAnimationSpeed, stepQFT, totalQftSubsteps]);
  
  // Function to reset QFT animation
  const resetQFT = useCallback(() => {
    setQftSubstep(0);
    setQftRunning(false);
    setWaveFunctionData([]);
    
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      for (let i = 0; i < algorithmConfig.exponentQubits; i++) {
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
  }, [algorithmConfig.exponentQubits]);
  
  // FIXED: Simulate final measurement with correct peak selection
  const simulateFinalMeasurement = useCallback(() => {
    if (!waveFunctionData || waveFunctionData.length === 0) return;
    
    console.log("Simulating final measurement");
    const peaks = algorithmConfig.peaks;
    const randomPeak = peaks[Math.floor(Math.random() * peaks.length)];
    setMeasurementResult(randomPeak);
    
    // Collapse exponent register qubits to a definite measured state
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      // Collapse the first exponent qubit to demonstrate measurement
      // In reality, all qubits would be measured, but we show one for visualization
      const measureTo0 = Math.random() < 0.5;
      newStates[0] = measureTo0 
        ? { alpha: { real: 1, imag: 0 }, beta: { real: 0, imag: 0 } }  // |0⟩
        : { alpha: { real: 0, imag: 0 }, beta: { real: 1, imag: 0 } }; // |1⟩
      
      console.log("Final measurement - Exponent qubit 0 collapsed to:", measureTo0 ? "|0⟩" : "|1⟩");
      return newStates;
    });
    
    const period = detectedPeriod || algorithmConfig.period;
    
    if (period % 2 === 0) {
      const a = Math.pow(algorithmConfig.a, period/2);
      const factor1 = math.gcd(a + 1, numberToFactor);
      const factor2 = math.gcd(a - 1, numberToFactor);
      
      if (factor1 > 1 && factor1 < numberToFactor && factor2 > 1 && factor2 < numberToFactor) {
        setFactors([factor1, factor2]);
      }
    }
    
  }, [waveFunctionData, detectedPeriod, algorithmConfig, numberToFactor]);
  
  // Function to navigate to a specific step (for detailed explanation navigation)
  const navigateToStep = useCallback((targetStep) => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    
    // Execute the corresponding step based on the target
    switch (targetStep) {
      case 'initialization':
        // Reset to initial state
        const totalQubits = algorithmConfig.exponentQubits + algorithmConfig.functionQubits;
        const initialStates = initializeRegister(totalQubits);
        setQubitStates(initialStates);
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'hadamard':
        simulateHadamard();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'modularExp':
        simulateHadamard();
        simulateModularExponentiation();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'measurement':
        simulateHadamard();
        simulateModularExponentiation();
        simulateRegisterMeasurement();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'qft':
        simulateHadamard();
        simulateModularExponentiation();
        simulateRegisterMeasurement();
        simulateQFT();
        setMeasurementResult(null);
        setFactors([]);
        break;
      case 'finalMeasurement':
        simulateHadamard();
        simulateModularExponentiation();
        simulateRegisterMeasurement();
        simulateQFT();
        // Generate wave function data if not available
        if (!waveFunctionData || waveFunctionData.length === 0) {
          const period = algorithmConfig.period;
          setDetectedPeriod(period);
          generateWaveFunction(period);
        }
        setTimeout(() => {
          simulateFinalMeasurement();
        }, 500);
        break;
      default:
        break;
    }
    
    setCurrentStep(targetStep);
    
    setTimeout(() => {
      setIsSimulating(false);
    }, 800);
    
  }, [
    isSimulating,
    algorithmConfig,
    initializeRegister,
    simulateHadamard,
    simulateModularExponentiation,
    simulateRegisterMeasurement,
    simulateQFT,
    simulateFinalMeasurement,
    waveFunctionData,
    generateWaveFunction
  ]);

  // Step Forward function - progress through algorithm
  const stepForward = useCallback(() => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    
    const nextStep = getNextStep(currentStep);
    
    // Execute the corresponding step
    switch (nextStep) {
      case 'hadamard':
        simulateHadamard();
        break;
      case 'modularExp':
        simulateModularExponentiation();
        break;
      case 'measurement':
        simulateRegisterMeasurement();
        break;
      case 'qft':
        simulateQFT();
        break;
      case 'finalMeasurement':
        simulateFinalMeasurement();
        break;
      default:
        break;
    }
    
    setCurrentStep(nextStep);
    
    setTimeout(() => {
      setIsSimulating(false);
    }, 800);
    
  }, [
    currentStep, 
    getNextStep, 
    isSimulating, 
    simulateHadamard, 
    simulateModularExponentiation, 
    simulateRegisterMeasurement, 
    simulateQFT, 
    simulateFinalMeasurement
  ]);

  // Step Backward function - go back to previous step
  const stepBackward = useCallback(() => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    
    const previousStep = getPreviousStep(currentStep);
    
    // Reset state based on the previous step
    switch (previousStep) {
      case 'initialization':
        // Reset to initial state
        const totalQubits = algorithmConfig.exponentQubits + algorithmConfig.functionQubits;
        const initialStates = initializeRegister(totalQubits);
        setQubitStates(initialStates);
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'hadamard':
        // Apply Hadamard to exponent register, reset function register
        simulateHadamard();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'modularExp':
        // Apply modular exponentiation
        simulateModularExponentiation();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'measurement':
        // Apply function register measurement
        simulateRegisterMeasurement();
        setWaveFunctionData([]);
        setDetectedPeriod(null);
        setMeasurementResult(null);
        setFactors([]);
        setQftSubstep(0);
        setQftRunning(false);
        break;
      case 'qft':
        // Apply QFT but not final measurement
        simulateQFT();
        setMeasurementResult(null);
        setFactors([]);
        break;
      default:
        break;
    }
    
    setCurrentStep(previousStep);
    
    setTimeout(() => {
      setIsSimulating(false);
    }, 800);
    
  }, [
    currentStep, 
    getPreviousStep, 
    isSimulating,
    algorithmConfig,
    initializeRegister,
    simulateHadamard, 
    simulateModularExponentiation, 
    simulateRegisterMeasurement, 
    simulateQFT
  ]);
  
  // Initialize the simulation
  useEffect(() => {
    console.log("Initializing simulation with config:", algorithmConfig);
    const totalQubits = algorithmConfig.exponentQubits + algorithmConfig.functionQubits;
    const initialStates = initializeRegister(totalQubits);
    setQubitStates(initialStates);
    
    console.log("Initial qubit states:", initialStates.slice(0, 2));
    
    // FIXED: Initialize with correct totalStates
    const emptyData = Array.from({ length: algorithmConfig.totalStates }, (_, i) => ({
      x: i,
      probability: 0.001 + (0.001 * Math.random())
    }));
    setWaveFunctionData(emptyData);
    
  }, [algorithmConfig, initializeRegister]);

  // Effect to reset simulation when number to factor changes
  useEffect(() => {
    resetSimulation();
  }, [numberToFactor, resetSimulation]);

  // Check if QFT is complete
  const isQftComplete = qftSubstep >= totalQftSubsteps - 1;

  return (
    <div className="max-w-full mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Shor's Algorithm Simulation</h1>
        <p className="mt-2 text-gray-600">
          Quantum factoring demonstration using period finding
        </p>
      </div>
      
      {/* Number Selection */}
      <div className="mb-6 text-center">
        <label className="text-lg font-medium text-gray-700 mr-4">Choose number to factor:</label>
        <div className="inline-flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setNumberToFactor(15)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              numberToFactor === 15 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            15 (factors: 3 × 5)
          </button>
          <button
            onClick={() => setNumberToFactor(77)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              numberToFactor === 77 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            77 (factors: 7 × 11)
          </button>
        </div>
      </div>

      {/* Algorithm Configuration Display */}
      <div className="mb-6 bg-blue-50 p-4 rounded-lg">
        <h3 className="font-medium text-blue-800 mb-2">Current Configuration</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-blue-600 font-medium">Number (N):</span> {algorithmConfig.N}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Base (a):</span> {algorithmConfig.a}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Period (r):</span> {algorithmConfig.period}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Function:</span> f(x) = {algorithmConfig.a}^x mod {algorithmConfig.N}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Exponent qubits:</span> {algorithmConfig.exponentQubits}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Function qubits:</span> {algorithmConfig.functionQubits}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Total states:</span> {algorithmConfig.totalStates}
          </div>
          <div>
            <span className="text-blue-600 font-medium">Peak spacing:</span> {algorithmConfig.peakSpacing}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Controls</h2>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="text-center py-2 px-4 rounded-lg bg-blue-50 border border-blue-200 flex-1">
            <span className="font-medium">Current Step:</span>
            <div className="mt-1 text-lg text-blue-700">{stepExplanations[currentStep]?.title || "Unknown"}</div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={stepBackward}
              disabled={currentStep === algorithmSteps[0] || isSimulating}
              className={`px-6 py-3 rounded-lg text-white text-lg font-medium ${
                currentStep === algorithmSteps[0] || isSimulating
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {isSimulating ? 'Simulating...' : 'Previous'}
            </button>
            
            <button
              onClick={stepForward}
              disabled={currentStep === algorithmSteps[algorithmSteps.length - 1] || isSimulating}
              className={`px-6 py-3 rounded-lg text-white text-lg font-medium ${
                currentStep === algorithmSteps[algorithmSteps.length - 1] || isSimulating
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSimulating ? 'Simulating...' : 'Next Step'}
            </button>
            
            <button
              onClick={resetSimulation}
              disabled={isSimulating}
              className={`px-6 py-3 rounded-lg text-lg font-medium ${
                isSimulating
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-red-100 text-red-600 hover:bg-red-200'
              }`}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* QFT Wave Pattern (shown on top during QFT step) */}
      {(currentStep === 'qft' || currentStep === 'finalMeasurement') && (
        <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            Quantum Fourier Transform Result
            <InfoTooltip
              title="Quantum Fourier Transform"
              content="The QFT transforms the periodic structure in the exponent register into peaks in the probability distribution. The positions of these peaks allow us to determine the period r."
            />
          </h2>
          
          {/* QFT Detailed Controls - only visible during QFT step */}
          {currentStep === 'qft' && (
            <div className="mb-6 bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800 mb-2">QFT Step-by-Step Visualization</h3>
              
              <div className="text-sm text-blue-700 mb-3">
                <p>The Quantum Fourier Transform (QFT) is revealing the hidden period in our quantum state.</p>
                <ol className="list-decimal list-inside mt-2 space-y-1 ml-2">
                  <li><strong>Hadamard gates</strong> (steps 1,2,10,18) - Create initial superpositions</li>
                  <li><strong>Controlled rotations</strong> (steps 3-9, 11-17) - Apply phase adjustments</li>
                  <li><strong>Interference pattern</strong> (steps 19-20) - Peaks emerge at positions related to period r={algorithmConfig.period}</li>
                </ol>
              </div>
              
              <div className="text-sm text-blue-700 mb-4">
                {qftExplanations[qftSubstep]}
              </div>
              
              <div className="flex justify-between items-center mb-4">
                <div className="text-sm">
                  Step {qftSubstep + 1} of {totalQftSubsteps}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Speed:</span>
                  <select 
                    value={qftAnimationSpeed}
                    onChange={(e) => setQftAnimationSpeed(Number(e.target.value))}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="2000">Slow</option>
                    <option value="1000">Medium</option>
                    <option value="500">Fast</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-center space-x-4">
                <button
                  onClick={resetQFT}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  disabled={qftRunning}
                >
                  Reset
                </button>
                <button
                  onClick={stepQFT}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  disabled={qftRunning || qftSubstep >= totalQftSubsteps - 1}
                >
                  Step Forward
                </button>
                <button
                  onClick={qftRunning ? () => setQftRunning(false) : playQFT}
                  className={`px-4 py-2 rounded ${
                    qftRunning 
                      ? 'bg-red-500 text-white hover:bg-red-600' 
                      : 'bg-green-500 text-white hover:bg-green-600'
                  }`}
                  disabled={qftSubstep >= totalQftSubsteps - 1}
                >
                  {qftRunning ? 'Pause' : 'Play'}
                </button>
              </div>
              
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${(qftSubstep / (totalQftSubsteps - 1)) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
          
          <WavePatternGraph 
            data={waveFunctionData} 
            period={detectedPeriod}
            highlightValue={measurementResult}
            qftComplete={currentStep === 'finalMeasurement' || isQftComplete}
            qftSubstep={qftSubstep}
            totalQftSubsteps={totalQftSubsteps}
            qubitStates={qubitStates}
            algorithmConfig={algorithmConfig}
          />
        </div>
      )}

      {/* Circuit Diagram */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">
          Algorithm Circuit Structure
          <InfoTooltip
            title="Quantum Circuit"
            content="This is a simplified representation of the quantum circuit for Shor's algorithm. In a real implementation, the modular exponentiation step would be built from many elementary gates."
          />
        </h2>
        
        <div className="overflow-auto">
          <svg width="800" height="350" className="mx-auto" role="img" aria-labelledby="circuit-title">
            <title id="circuit-title">Quantum Circuit Diagram for Shor's Algorithm</title>
            <desc>Shows the flow of quantum operations: initialization, Hadamard gates, modular exponentiation, measurements, QFT, and classical post-processing</desc>
            
            <rect x="0" y="0" width="800" height="280" fill="#f8fafc" />
            
            {Array.from({ length: algorithmConfig.exponentQubits + algorithmConfig.functionQubits }, (_, i) => (
              <line 
                key={`line-${i}`}
                x1="50" 
                y1={40 + i * 15} 
                x2="750" 
                y2={40 + i * 15} 
                stroke="#94a3b8" 
                strokeWidth="1"
              />
            ))}
            
            {Array.from({ length: algorithmConfig.exponentQubits }, (_, i) => (
              <text 
                key={`label-exp-${i}`}
                x="30" 
                y={44 + i * 15} 
                fill="#1e293b" 
                fontSize="10"
                textAnchor="end"
              >
                |x{i}⟩
              </text>
            ))}
            
            {Array.from({ length: algorithmConfig.functionQubits }, (_, i) => (
              <text 
                key={`label-func-${i}`}
                x="30" 
                y={44 + (i + algorithmConfig.exponentQubits) * 15} 
                fill="#1e293b" 
                fontSize="10"
                textAnchor="end"
              >
                |f{i}⟩
              </text>
            ))}
            
            {Array.from({ length: algorithmConfig.exponentQubits }, (_, i) => (
              <g key={`h-gate-group-${i}`}>
                <title>Hadamard Gate on Qubit {i}</title>
                <rect 
                  x="100" 
                  y={30 + i * 15} 
                  width="20" 
                  height="20" 
                  fill={currentStep === 'initialization' ? "#94a3b8" : "#3b82f6"} 
                  stroke="#1e40af"
                  strokeWidth="1"
                  rx="2"
                />
                <text 
                  x="110" 
                  y={44 + i * 15} 
                  fill="white" 
                  fontSize="10"
                  textAnchor="middle"
                >
                  H
                </text>
              </g>
            ))}
            
            <g>
              <title>Modular Exponentiation: f(x) = {algorithmConfig.a}^x mod {algorithmConfig.N}</title>
              <rect 
                x="200" 
                y="20" 
                width="100" 
                height={20 + (algorithmConfig.exponentQubits + algorithmConfig.functionQubits) * 15} 
                fill={currentStep === 'initialization' || currentStep === 'hadamard' ? "#94a3b8" : "#22c55e"} 
                fillOpacity="0.2"
                stroke={currentStep === 'initialization' || currentStep === 'hadamard' ? "#64748b" : "#16a34a"}
                strokeWidth="2"
                rx="4"
              />
              
              <text 
                x="250" 
                y="145" 
                fill={currentStep === 'initialization' || currentStep === 'hadamard' ? "#64748b" : "#16a34a"}
                fontSize="12"
                textAnchor="middle"
              >
                f(x) = {algorithmConfig.a}^x mod {algorithmConfig.N}
              </text>
            </g>
            
            {Array.from({ length: algorithmConfig.functionQubits }, (_, i) => (
              <g key={`meas-func-group-${i}`}>
                <title>Measurement of Function Register Qubit {i + algorithmConfig.exponentQubits}</title>
                <rect 
                  x="350" 
                  y={30 + (i + algorithmConfig.exponentQubits) * 15} 
                  width="20" 
                  height="20" 
                  fill={currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' ? "#94a3b8" : "#f59e0b"} 
                  stroke="#b45309"
                  strokeWidth="1"
                  rx="2"
                />
                <text 
                  x="360" 
                  y={44 + (i + algorithmConfig.exponentQubits) * 15} 
                  fill="white" 
                  fontSize="10"
                  textAnchor="middle"
                >
                  M
                </text>
              </g>
            ))}
            
            <g>
              <title>Quantum Fourier Transform on Exponent Register</title>
              <rect 
                x="450" 
                y="20" 
                width="80" 
                height={20 + algorithmConfig.exponentQubits * 15} 
                fill={currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' || currentStep === 'measurement' ? "#94a3b8" : "#8b5cf6"} 
                fillOpacity="0.2"
                stroke={currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' || currentStep === 'measurement' ? "#64748b" : "#7c3aed"}
                strokeWidth="2"
                rx="4"
              />
              
              <text 
                x="490" 
                y="110" 
                fill={currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' || currentStep === 'measurement' ? "#64748b" : "#7c3aed"}
                fontSize="16"
                fontWeight="bold"
                textAnchor="middle"
              >
                QFT
              </text>
            </g>
            
            {Array.from({ length: algorithmConfig.exponentQubits }, (_, i) => (
              <g key={`meas-final-group-${i}`}>
                <title>Final Measurement of Exponent Register Qubit {i}</title>
                <rect 
                  x="600" 
                  y={30 + i * 15} 
                  width="20" 
                  height="20" 
                  fill={currentStep === 'finalMeasurement' ? "#ef4444" : "#94a3b8"} 
                  stroke={currentStep === 'finalMeasurement' ? "#b91c1c" : "#64748b"}
                  strokeWidth="1"
                  rx="2"
                />
                <text 
                  x="610" 
                  y={44 + i * 15} 
                  fill="white" 
                  fontSize="10"
                  textAnchor="middle"
                >
                  M
                </text>
              </g>
            ))}
            
            <g>
              <title>Classical Post-Processing for Factor Extraction</title>
              <rect 
                x="680" 
                y="60" 
                width="50" 
                height="80" 
                fill={currentStep === 'finalMeasurement' ? "#f8fafc" : "#94a3b8"} 
                stroke={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                strokeWidth="1"
                strokeDasharray={currentStep === 'finalMeasurement' ? "none" : "4,2"}
                rx="2"
              />
              
              <text 
                x="705" 
                y="90" 
                fill={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                fontSize="8"
                textAnchor="middle"
              >
                Classical
              </text>
              <text 
                x="705" 
                y="105" 
                fill={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                fontSize="8"
                textAnchor="middle"
              >
                Post-
              </text>
              <text 
                x="705" 
                y="120" 
                fill={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                fontSize="8"
                textAnchor="middle"
              >
                Processing
              </text>
            </g>
            
            {currentStep === 'hadamard' && (
              <circle cx="110" cy="10" r="8" fill="#3b82f6">
                <title>Current Step: Hadamard Gates</title>
              </circle>
            )}
            {currentStep === 'modularExp' && (
              <circle cx="250" cy="10" r="8" fill="#22c55e">
                <title>Current Step: Modular Exponentiation</title>
              </circle>
            )}
            {currentStep === 'measurement' && (
              <circle cx="360" cy="10" r="8" fill="#f59e0b">
                <title>Current Step: Function Register Measurement</title>
              </circle>
            )}
            {currentStep === 'qft' && (
              <circle cx="490" cy="10" r="8" fill="#8b5cf6">
                <title>Current Step: Quantum Fourier Transform</title>
              </circle>
            )}
            {currentStep === 'finalMeasurement' && (
              <circle cx="610" cy="10" r="8" fill="#ef4444">
                <title>Current Step: Final Measurement</title>
              </circle>
            )}
          </svg>
        </div>
      </div>

      {/* Algorithm Steps and Detailed Explanation - Side by Side Layout */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Algorithm Steps - Left Column */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Algorithm Steps</h2>
          
          <div className="space-y-3">
            {algorithmSteps.map((step, index) => (
              <StepExplanation 
                key={step} 
                step={step} 
                isActive={currentStep === step} 
              />
            ))}
          </div>
        </div>

        {/* Detailed Step Explanation - Right Column */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Detailed Step Explanation</h2>
          
          <DetailedStepExplanation 
            currentStep={currentStep} 
            algorithmConfig={algorithmConfig}
            algorithmSteps={algorithmSteps}
            onStepChange={navigateToStep}
            isSimulating={isSimulating}
          />
        </div>
      </div>

      {/* Bloch Spheres */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Quantum Register States</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Exponent Register Bloch Sphere */}
          <div>
            {qubitStates[0] && (
              <Bloch3D 
                state={qubitStates[0]} 
                previousState={null}
                title={`Exponent Register (Qubit 0 of ${algorithmConfig.exponentQubits})`}
              />
            )}
          </div>
          
          {/* Function Register Bloch Sphere */}
          <div>
            {qubitStates[algorithmConfig.exponentQubits] && (
              <Bloch3D 
                state={qubitStates[algorithmConfig.exponentQubits]} 
                previousState={null}
                title={`Function Register (Qubit 0 of ${algorithmConfig.functionQubits})`}
              />
            )}
          </div>
        </div>
      </div>

      {/* FIXED Results Panel - shown after final measurement */}
      {currentStep === 'finalMeasurement' && (
        <div className="mb-6 bg-green-50 p-6 rounded-lg border border-green-200">
          <h2 className="text-xl font-semibold text-green-800 mb-4">Results</h2>
          
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <h3 className="font-medium text-green-700">Measured Value:</h3>
              <p className="text-green-800 font-mono text-lg">{measurementResult}</p>
              <div className="mt-3">
                <p className="text-sm text-gray-700">
                  After QFT, we measured {measurementResult}, one of the peaks in the probability distribution.
                </p>
                
                <div className="bg-green-50 p-4 rounded-lg mt-3">
                  <p className="font-medium text-green-800 mb-2">Period Extraction Process:</p>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700">
                    <li>QFT creates peaks at multiples of {algorithmConfig.totalStates}/{algorithmConfig.period} = {Math.floor(algorithmConfig.totalStates/algorithmConfig.period)}</li>
                    <li>Expected peaks: {algorithmConfig.peaks.slice(0, 4).join(', ')}</li>
                    <li>From measurement {measurementResult}: {measurementResult}/{algorithmConfig.totalStates} ≈ {(measurementResult/algorithmConfig.totalStates).toFixed(3)}</li>
                    <li>Using continued fractions to find period r = {algorithmConfig.period}</li>
                  </ol>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-green-700">Factors of {numberToFactor}:</h3>
              {factors.length === 2 ? (
                <div>
                  <p className="text-green-800 font-mono text-2xl mb-2">
                    {factors[0]} × {factors[1]} = {numberToFactor}
                  </p>
                  <p className="text-sm text-gray-700">
                    Using the period r={algorithmConfig.period}, we calculate: <br/>
                    gcd({algorithmConfig.a}^(r/2) - 1, {numberToFactor}) = {factors[0]} <br/>
                    gcd({algorithmConfig.a}^(r/2) + 1, {numberToFactor}) = {factors[1]}
                  </p>
                </div>
              ) : (
                <p className="text-orange-600">Calculating factors from detected period...</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShorsAlgorithmSimulation;