import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart } from 'recharts';
import { Info, ZoomIn, ZoomOut, RefreshCw, Play, Pause, ChevronRight, ArrowRight } from 'lucide-react';
import * as math from 'mathjs';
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
          className={`absolute z-50 top-6 w-64 bg-white border rounded-lg shadow-lg p-4 ${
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

// Define step explanations at the module level so it can be accessed across components
const stepExplanations = {
  'initialization': {
    title: 'Initialization',
    content: 'All qubits start in the |0⟩ state. On the Bloch sphere, each qubit is represented by an arrow pointing to the north pole.'
  },
  'hadamard': {
    title: 'Creating Superposition',
    content: 'Hadamard gates are applied to all 8 qubits in the exponent register, creating an equal superposition of all possible inputs from 0 to 255. Each arrow rotates from the north pole to the equator (along the +x axis).'
  },
  'modularExp': {
    title: 'Modular Exponentiation',
    content: 'This operation entangles the two registers by computing f(x)=2ˣ mod 15 for all values of x simultaneously. The function register now contains the result of this computation.'
  },
  'measurement': {
    title: 'Measurement of Function Register',
    content: 'The function register is measured, collapsing it to a specific value. This projects the exponent register into a superposition of only those x values that yield that particular f(x).'
  },
  'qft': {
    title: 'Quantum Fourier Transform',
    content: 'The QFT is applied to the exponent register. This transforms the periodic structure in the register into peaks in the probability distribution, making the period observable through measurement.'
  },
  'finalMeasurement': {
    title: 'Measurement and Classical Post-Processing',
    content: 'The exponent register is measured, yielding a value from which the period can be extracted using the continued fraction algorithm. From this period, we can find the factors of 15.'
  }
};

// New component: State Vector Visualization
const StateVectorVisualization = ({ stateVector, highlightBin = null, width = "100%", height = 300, title = "State Vector" }) => {
  // If no state vector or empty, return placeholder
  if (!stateVector || stateVector.length === 0) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-50 border rounded-lg"
        style={{ width, height }}
      >
        <p className="text-gray-500">No state vector data available</p>
      </div>
    );
  }

  // Format data for visualization - converting complex numbers to magnitude/phase
  const data = stateVector.map((complex, index) => {
    // Calculate magnitude (amplitude) and phase
    const magnitude = Math.sqrt(Math.pow(complex.real, 2) + Math.pow(complex.imag, 2));
    const phase = Math.atan2(complex.imag, complex.real) * (180 / Math.PI);
    
    return {
      bin: index,
      binLabel: index.toString(2).padStart(Math.log2(stateVector.length), '0'),
      magnitude,
      probability: magnitude * magnitude,
      phase,
      complex
    };
  });

  return (
    <div className="mb-6">
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <div style={{ width, height }}>
        <ResponsiveContainer>
          <ComposedChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="bin" 
              tick={{ fontSize: 10 }}
              label={{ value: 'State Index (|0⟩ to |255⟩)', position: 'bottom', fontSize: 12 }}
            />
            <YAxis 
              yAxisId="probability"
              domain={[0, 'auto']}
              label={{ value: 'Probability', angle: -90, position: 'insideLeft', fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value, name, props) => {
                if (name === 'probability') {
                  return [`${(value * 100).toFixed(4)}%`, 'Probability'];
                }
                return [value, name];
              }}
              labelFormatter={(label) => {
                const bin = data[label].binLabel;
                return `State |${bin}⟩ (${label})`;
              }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload;
                  const complex = item.complex;
                  return (
                    <div className="bg-white p-3 border shadow-md rounded-md">
                      <p className="font-medium text-sm">{`State |${item.binLabel}⟩ (${item.bin})`}</p>
                      <p className="text-sm">{`Amplitude: ${item.magnitude.toFixed(4)}`}</p>
                      <p className="text-sm">{`Probability: ${(item.probability * 100).toFixed(4)}%`}</p>
                      <p className="text-sm">{`Phase: ${item.phase.toFixed(2)}°`}</p>
                      <p className="text-sm font-mono">{`${complex.real.toFixed(4)} + ${complex.imag.toFixed(4)}i`}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="probability"
              yAxisId="probability"
              fill={(entry) => {
                // Highlight the selected bin
                if (entry.bin === highlightBin) return '#ef4444';
                // Use color based on phase
                return `hsl(${((entry.phase + 180) % 360)}, 80%, 60%)`;
              }}
              isAnimationActive={true}
              animationDuration={1000}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// New component: Phase Visualization for Full State
const PhaseColorLegend = () => {
  // Generate a gradient of phase colors
  const colors = Array.from({ length: 12 }, (_, i) => {
    const phase = (i / 12) * 360;
    return {
      phase,
      color: `hsl(${phase}, 80%, 60%)`
    };
  });

  return (
    <div className="bg-white p-3 border rounded-md mb-4">
      <h4 className="text-sm font-medium mb-2">Phase Color Legend</h4>
      <div className="flex justify-between">
        <span className="text-xs">-180°</span>
        <span className="text-xs">0°</span>
        <span className="text-xs">+180°</span>
      </div>
      <div className="h-4 w-full bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 rounded"></div>
      <div className="mt-1 text-xs text-center">Phase angle of complex amplitude</div>
    </div>
  );
};

// New component: Tensor Product Explainer
const TensorProductExplainer = ({ qubitStates, numQubits = 8 }) => {
  // Generate a small example of tensor product calculation for 2 qubits
  return (
    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
      <h3 className="font-medium text-blue-800 mb-2">Tensor Product Explanation</h3>
      <p className="text-sm text-blue-700 mb-3">
        The <strong>tensor product</strong> combines individual qubit states into a complete quantum state vector.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-medium text-blue-700 mb-1">For 2 qubits:</h4>
          <div className="bg-white p-3 rounded border text-sm">
            <p className="font-mono">
              |ψ₀⟩ = α₀|0⟩ + β₀|1⟩<br/>
              |ψ₁⟩ = α₁|0⟩ + β₁|1⟩
            </p>
            <div className="my-2 border-t border-b py-1">
              |ψ₀⟩ ⊗ |ψ₁⟩ = 
            </div>
            <p className="font-mono">
              α₀α₁|00⟩ + α₀β₁|01⟩ + β₀α₁|10⟩ + β₀β₁|11⟩
            </p>
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-blue-700 mb-1">For {numQubits} qubits:</h4>
          <div className="bg-white p-3 rounded border text-sm">
            <p>
              The tensor product of {numQubits} qubits produces a state vector with 2<sup>{numQubits}</sup> = {Math.pow(2, numQubits)} amplitudes.
            </p>
            <p className="mt-2">
              Each amplitude corresponds to one possible computational basis state |{Array(numQubits).fill('0').join('')}⟩ to |{Array(numQubits).fill('1').join('')}⟩.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// New component: QFT Explainer with Matrix Visualization
const QFTExplainer = ({ isExpanded = false, toggleExpand = () => {} }) => {
  return (
    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 mb-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium text-purple-800">Quantum Fourier Transform Explained</h3>
        <button 
          onClick={toggleExpand} 
          className="text-purple-600 hover:text-purple-800"
        >
          {isExpanded ? 'Show Less' : 'Show More'}
        </button>
      </div>
      
      <p className="text-sm text-purple-700 my-2">
        The QFT transforms quantum states from the time domain to the frequency domain, revealing periodic patterns.
      </p>
      
      {isExpanded && (
        <div className="mt-3">
          <div className="bg-white p-3 rounded border mb-3">
            <h4 className="text-sm font-medium text-purple-800 mb-2">QFT Formula:</h4>
            <p className="font-mono text-sm">
              QFT|j⟩ = (1/√N) ∑<sub>k=0</sub><sup>N-1</sup> e<sup>2πijk/N</sup>|k⟩
            </p>
            <p className="mt-2 text-xs">
              Where N = 2<sup>n</sup> for n qubits, j is the input state, and k is the output state.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-purple-800 mb-2">Key Properties:</h4>
              <ul className="list-disc list-inside text-sm text-purple-700">
                <li>If the input has period r, the output has peaks at multiples of N/r</li>
                <li>Similar to the classical Fourier transform</li>
                <li>Quantum advantage: computes all N outputs simultaneously</li>
                <li>Essential component in many quantum algorithms</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-purple-800 mb-2">Implementation:</h4>
              <ul className="list-disc list-inside text-sm text-purple-700">
                <li>Apply Hadamard gates to each qubit</li>
                <li>Apply controlled phase rotations</li>
                <li>Reverse the order of qubits (not always needed)</li>
                <li>For n qubits, requires only O(n²) gates instead of O(2<sup>n</sup>)</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-3 bg-white p-3 rounded border">
            <h4 className="text-sm font-medium text-purple-800 mb-2">QFT Matrix (4×4 example):</h4>
            <div className="flex justify-center">
              <div className="font-mono text-sm">
                (1/2) × <br/>
                [<br/>
                &nbsp;&nbsp;1 &nbsp;&nbsp;&nbsp; 1 &nbsp;&nbsp;&nbsp; 1 &nbsp;&nbsp;&nbsp; 1<br/>
                &nbsp;&nbsp;1 &nbsp;&nbsp;&nbsp; i &nbsp;&nbsp; -1 &nbsp;&nbsp; -i<br/>
                &nbsp;&nbsp;1 &nbsp;&nbsp; -1 &nbsp;&nbsp;&nbsp; 1 &nbsp;&nbsp; -1<br/>
                &nbsp;&nbsp;1 &nbsp;&nbsp; -i &nbsp;&nbsp; -1 &nbsp;&nbsp;&nbsp; i<br/>
                ]
              </div>
            </div>
            <p className="mt-2 text-xs text-center">
              For 8 qubits, this would be a 256×256 matrix (too large to show)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Function to calculate the tensor product of multiple qubit states
const calculateTensorProduct = (qubitStates, numQubits) => {
  if (!qubitStates || qubitStates.length < numQubits) {
    return [];
  }
  
  // Initialize a state vector for |0...0⟩ with a single 1 and the rest 0s
  let initialStateVector = [{ real: 1, imag: 0 }];
  for (let i = 1; i < Math.pow(2, numQubits); i++) {
    initialStateVector.push({ real: 0, imag: 0 });
  }
  
  // For each qubit, calculate its contribution to the tensor product
  for (let qubitIndex = 0; qubitIndex < numQubits; qubitIndex++) {
    // Get the state of the current qubit
    const qubitState = qubitStates[qubitIndex];
    
    // Handle undefined or invalid qubit states
    if (!qubitState || !qubitState.alpha || !qubitState.beta) {
      continue;
    }
    
    // Extract alpha and beta for this qubit (they define the superposition state)
    const alpha = qubitState.alpha;
    const beta = qubitState.beta;
    
    // Create a new state vector to hold the result of this step
    const newStateVector = Array(Math.pow(2, numQubits)).fill().map(() => ({ real: 0, imag: 0 }));
    
    // For each possible state in the current state vector
    for (let stateIndex = 0; stateIndex < Math.pow(2, numQubits); stateIndex++) {
      // The indices of the resulting states after tensor product
      const index0 = stateIndex; // State with current qubit as |0⟩
      const index1 = stateIndex | (1 << qubitIndex); // State with current qubit as |1⟩
      
      // Complex number multiplication with alpha and beta
      const currentAmplitude = initialStateVector[stateIndex];
      
      // State with qubit as |0⟩: multiply by alpha
      newStateVector[index0].real += (currentAmplitude.real * alpha.real - currentAmplitude.imag * alpha.imag);
      newStateVector[index0].imag += (currentAmplitude.real * alpha.imag + currentAmplitude.imag * alpha.real);
      
      // State with qubit as |1⟩: multiply by beta
      newStateVector[index1].real += (currentAmplitude.real * beta.real - currentAmplitude.imag * beta.imag);
      newStateVector[index1].imag += (currentAmplitude.real * beta.imag + currentAmplitude.imag * beta.real);
    }
    
    // Update the state vector for the next iteration
    initialStateVector = newStateVector;
  }
  
  // Return the final state vector
  return initialStateVector;
};

// Function to apply Quantum Fourier Transform to a state vector
const applyQFT = (stateVector, numQubits) => {
  const N = Math.pow(2, numQubits);
  if (!stateVector || stateVector.length !== N) {
    return [];
  }
  
  // Create a new state vector for the result
  const resultStateVector = Array(N).fill().map(() => ({ real: 0, imag: 0 }));
  
  // Calculate QFT for each output state k
  for (let k = 0; k < N; k++) {
    // For each input state j
    for (let j = 0; j < N; j++) {
      // Calculate phase angle (2π * j * k / N)
      const angle = (2 * Math.PI * j * k) / N;
      
      // e^(i*angle) = cos(angle) + i*sin(angle)
      const cosAngle = Math.cos(angle);
      const sinAngle = Math.sin(angle);
      
      // Complex multiplication with the input amplitude
      const inputReal = stateVector[j].real;
      const inputImag = stateVector[j].imag;
      
      // Accumulate result (complex multiplication)
      resultStateVector[k].real += (inputReal * cosAngle - inputImag * sinAngle);
      resultStateVector[k].imag += (inputReal * sinAngle + inputImag * cosAngle);
    }
    
    // Normalize by 1/sqrt(N)
    const normFactor = 1 / Math.sqrt(N);
    resultStateVector[k].real *= normFactor;
    resultStateVector[k].imag *= normFactor;
  }
  
  return resultStateVector;
};

// Function to calculate partial QFT for visualization
const applyPartialQFT = (stateVector, numQubits, qftStep) => {
  // For intermediate visualization, we apply QFT to a subset of qubits
  // qftStep ranges from 0 (no QFT) to numQubits (full QFT)
  if (qftStep <= 0) return stateVector;
  if (qftStep >= numQubits) return applyQFT(stateVector, numQubits);
  
  const N = Math.pow(2, numQubits);
  if (!stateVector || stateVector.length !== N) {
    return [];
  }
  
  // Create a new state vector for the result
  const resultStateVector = Array(N).fill().map(() => ({ real: 0, imag: 0 }));
  
  // Apply partial QFT (more complex in reality, but simplified for visualization)
  // This is a rough approximation - actual partial QFT would need to track phases correctly
  for (let k = 0; k < N; k++) {
    // Calculate which bits are affected by partial QFT
    const qftMask = (1 << qftStep) - 1; // Mask for qubits affected by QFT
    const qftPart = k & qftMask; // Extract the bits affected by QFT
    const nonQftPart = k & ~qftMask; // Extract the bits not affected by QFT
    
    // For each input state j
    for (let j = 0; j < N; j++) {
      // Only consider states that match in non-QFT part
      if ((j & ~qftMask) === nonQftPart) {
        const jQftPart = j & qftMask;
        
        // Calculate phase angle for QFT part
        const angle = (2 * Math.PI * jQftPart * qftPart) / (1 << qftStep);
        
        // e^(i*angle) = cos(angle) + i*sin(angle)
        const cosAngle = Math.cos(angle);
        const sinAngle = Math.sin(angle);
        
        // Complex multiplication with the input amplitude
        const inputReal = stateVector[j].real;
        const inputImag = stateVector[j].imag;
        
        // Accumulate result (complex multiplication)
        resultStateVector[k].real += (inputReal * cosAngle - inputImag * sinAngle);
        resultStateVector[k].imag += (inputReal * sinAngle + inputImag * cosAngle);
      }
    }
    
    // Normalize by 1/sqrt(2^qftStep) for the QFT part
    const normFactor = 1 / Math.sqrt(1 << qftStep);
    resultStateVector[k].real *= normFactor;
    resultStateVector[k].imag *= normFactor;
  }
  
  return resultStateVector;
};

// Function to generate state vector with a specific period
const generatePeriodicStateVector = (numQubits, period, phaseOffset = 0) => {
  const N = Math.pow(2, numQubits);
  const stateVector = Array(N).fill().map(() => ({ real: 0, imag: 0 }));
  
  // Number of full periods that fit in N
  const numPeriods = Math.floor(N / period);
  
  // For a periodic state, only specific indices have non-zero amplitude
  for (let p = 0; p < period; p++) {
    // For periodic functions, positions at p, p+period, p+2*period, etc. have equal amplitudes
    for (let k = 0; k < numPeriods; k++) {
      const index = p + k * period;
      if (index < N) {
        // Amplitude is 1/sqrt(period*numPeriods) for normalization
        // Phase depends on position within the period
        const angle = (phaseOffset + (2 * Math.PI * p) / period) % (2 * Math.PI);
        stateVector[index].real = Math.cos(angle) / Math.sqrt(period * numPeriods);
        stateVector[index].imag = Math.sin(angle) / Math.sqrt(period * numPeriods);
      }
    }
  }
  
  return stateVector;
};

// Format complex number for display
const formatComplex = (num) => {
  if (num === undefined) return 'undefined';
  
  if (typeof num === 'number') {
    return num.toFixed(3);
  }
  
  if (isNaN(num.real) || isNaN(num.imag)) {
    return 'NaN';
  }
  
  return `${num.real.toFixed(3)}${num.imag >= 0 ? ' + ' : ' - '}${Math.abs(num.imag).toFixed(3)}i`;
};

// Main Component
const AdvShorsAlgorithmSimulation = () => {
  // Constants
  const totalQubits = 12;
  const exponentQubits = 8;
  const functionQubits = 4;
  const possibleStates = Math.pow(2, exponentQubits);
  
  // Steps in order
  const algorithmSteps = [
    'initialization',
    'hadamard',
    'modularExp',
    'measurement',
    'qft',
    'finalMeasurement'
  ];
  
  // Algorithm state
  const [currentStep, setCurrentStep] = useState('initialization');
  const [isSimulating, setIsSimulating] = useState(false);
  const [numberToFactor] = useState(15);
  const [qubitStates, setQubitStates] = useState([]);
  const [waveFunctionData, setWaveFunctionData] = useState([]);
  const [detectedPeriod, setDetectedPeriod] = useState(null);
  const [measurementResult, setMeasurementResult] = useState(null);
  const [factors, setFactors] = useState([]);
  
  // State vector visualization
  const [stateVector, setStateVector] = useState([]);
  const [qftStateVector, setQftStateVector] = useState([]);
  
  // QFT explanation expanded state
  const [isQftExplainerExpanded, setIsQftExplainerExpanded] = useState(false);
  
  // Add state for register tab
  const [activeRegisterTab, setActiveRegisterTab] = useState('exponent');
  
  // QFT substep state
  const [qftSubstep, setQftSubstep] = useState(0);
  const [qftRunning, setQftRunning] = useState(false);
  const [qftAnimationSpeed, setQftAnimationSpeed] = useState(1000); // ms per step
  const totalQftSubsteps = 20; // Total animation steps for full QFT

  // New - visualization mode
  const [visualizationMode, setVisualizationMode] = useState('standard'); // 'standard' or 'detailed'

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
  
  // Get next step
  const getNextStep = useCallback((currentStep) => {
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex < algorithmSteps.length - 1) {
      return algorithmSteps[currentIndex + 1];
    }
    return currentStep;
  }, [algorithmSteps]);
  
  // Updated Wave Pattern Component with tensor product and QFT visualization
  const WavePatternGraph = ({ 
    data, 
    period, 
    highlightValue = null, 
    qftComplete = false, 
    qftSubstep = 0, 
    totalQftSubsteps = 20, 
    qubitStates = [], 
    stateVector = [], 
    qftStateVector = []
  }) => {
    // Ensure we have data to display
    if (!data || data.length === 0) {
      return (
        <div className="h-64 mt-4 flex items-center justify-center bg-gray-50 border rounded-lg">
          <p className="text-gray-500">No data available for visualization</p>
        </div>
      );
    }
    
    // Filter to only show the first 64 points for better visibility
    const sampledData = data.filter((_, index) => index % 4 === 0).slice(0, 64);
    
    // Calculate the expected peak positions for annotations
    const peakPositions = period 
      ? Array.from({ length: Math.floor(256/period) }, (_, i) => i * period)
      : [];
    
    // Calculate completion percentage for progress indicator
    const completionPercentage = (qftSubstep / (totalQftSubsteps - 1)) * 100;
    
    // Create 8 distinct synthetic qubit lines that change with QFT step
    const createQubitLines = () => {
      const qubitLines = [];
      
      // For each of the 8 qubits
      for (let qubit = 0; qubit < 8; qubit++) {
        // Create a data series for this qubit
        const qubitData = [];
        
        // Each qubit's frequency is a power of 2
        const frequency = Math.pow(2, qubit % 3); 
        const phaseOffset = (qubit * Math.PI) / 4;
        
        // Calculate how much this qubit has transformed based on QFT step
        let qubitTransformFactor = 0;
        
        if (qftSubstep >= 1) {
          // Early steps primarily affect qubits 0-2
          if (qubit < 3) {
            qubitTransformFactor = Math.min(qftSubstep / 7, 1);
          }
          // Mid steps affect qubits 3-5
          else if (qubit < 6 && qftSubstep >= 8) {
            qubitTransformFactor = Math.min((qftSubstep - 7) / 7, 1);
          }
          // Late steps affect qubits 6-7
          else if (qftSubstep >= 15) {
            qubitTransformFactor = Math.min((qftSubstep - 14) / 6, 1);
          }
        }
        
        // Generate points that simulate this qubit's contribution based on QFT progress
        for (let i = 0; i < sampledData.length; i++) {
          const x = sampledData[i].x;
          
          // Starting pattern (nearly flat)
          let baseValue = 0.05;
          
          // As QFT progresses, develop increasing frequency patterns based on qubit position
          if (qubitTransformFactor > 0) {
            // The pattern develops as QFT progresses
            const developingPattern = 0.15 * Math.sin(
              (x * Math.pow(2, qubit) * Math.PI) / 256 + 
              phaseOffset + qubit * qubitTransformFactor
            );
            
            // Enhanced amplitude near relevant peaks
            let peakEnhancement = 0;
            if (qubitTransformFactor > 0.5) {
              // Each qubit contributes most strongly to peaks at its own frequency
              const qubitPeakSpacing = 256 / Math.pow(2, qubit);
              
              // Check if this x is near a peak for this qubit
              for (let p = 0; p < Math.pow(2, qubit); p++) {
                const peakPos = p * qubitPeakSpacing;
                const distance = Math.min(
                  Math.abs(x - peakPos),
                  Math.abs(x - peakPos - 256),
                  Math.abs(x - peakPos + 256)
                );
                
                if (distance < 16) {
                  // Stronger peak enhancement as QFT completes
                  peakEnhancement = 0.1 * (1 - distance/16) * qubitTransformFactor;
                  break;
                }
              }
            }
            
            // Combine base value, developing pattern, and peak enhancement
            baseValue += developingPattern * qubitTransformFactor + peakEnhancement;
          }
          
          // Ensure positive values and add to data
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
    
    // Generate the qubit lines
    const qubitLines = createQubitLines();
      
    return (
      <div className="mt-4">
        {/* QFT Progress Indicator */}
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
  
        {/* Combined chart with qubit lines */}
        <div className="h-96"> {/* Increased height for better visibility */}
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
          
          {/* Legend for qubit lines */}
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
                domain={[0, 255]}
                allowDataOverflow={true}
                ticks={[0, 16, 32, 48, 64, 80, 96, 112, 128, 144, 160, 176, 192, 208, 224, 240, 255]}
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
  
              {/* Draw all 8 qubit lines first (below the bars) */}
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
              
              {/* Bar Chart */}
              <Bar 
                dataKey="probability" 
                data={sampledData}
                fill={(entry) => {
                  // Highlight the measured value in red
                  if (entry.x === highlightValue) return '#ef4444';
                  
                  // Highlight peak positions in deeper blue
                  if (peakPositions.some(pos => Math.abs(entry.x - pos) < 4)) return '#1e40af';
                  
                  // Default color with transparency to see the qubit lines
                  return 'rgba(79, 70, 229, 0.3)';
                }}
                isAnimationActive={true}
                animationDuration={1000}
                name="probability"
              />
              
              {/* Main Line Chart */}
              <Line 
                type="monotone" 
                dataKey="probability"
                data={sampledData}
                name="Amplitude"
                stroke="#ef4444"
                strokeWidth={3}
                dot={(dataPoint) => {
                  // Custom dot rendering for highlighted values and peaks
                  const highlight = dataPoint.payload.x === highlightValue;
                  const isPeak = peakPositions.some(pos => Math.abs(dataPoint.payload.x - pos) < 4);
                  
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
              Expected peaks at positions: {peakPositions.join(', ')}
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
  
  // Reset simulation
  const resetSimulation = useCallback(() => {
    setCurrentStep('initialization');
    setQubitStates(initializeRegister(totalQubits));
    setWaveFunctionData([]);
    setStateVector([]);
    setQftStateVector([]);
    setDetectedPeriod(null);
    setMeasurementResult(null);
    setFactors([]);
    setIsSimulating(false);
    setQftSubstep(0);
    setQftRunning(false);
  }, [totalQubits]);
  
  // Initialize qubit states for a register
  const initializeRegister = useCallback((numQubits) => {
    return Array.from({ length: numQubits }, () => ({
      alpha: { real: 1, imag: 0 },
      beta: { real: 0, imag: 0 }
    }));
  }, []);
  
  // Generate wave function data with period
  const generateWaveFunction = useCallback((period = 4, amplitudeScale = 1.0) => {
    // Expected observation: peaks at multiples of 256/period
    const peakPositions = [];
    for (let i = 0; i < period; i++) {
      const position = Math.floor(i * (possibleStates / period));
      peakPositions.push(position);
    }
    
    // Generate data with much more pronounced peaks at the expected positions
    const data = Array.from({ length: possibleStates }, (_, i) => {
      // Start with a very low baseline probability
      let probability = 0.005; 
      
      // Add pronounced peaks at the expected positions
      for (const peakPos of peakPositions) {
        // Calculate distance to the peak, accounting for wraparound
        const distance = Math.min(
          Math.abs(i - peakPos),
          Math.abs(i - peakPos - possibleStates),
          Math.abs(i - peakPos + possibleStates)
        );
        
        // Create sharp peaks with exponential falloff
        if (distance < 8) {
          // Much higher peak values (0.8 instead of 0.95/period)
          // Scale by the provided amplitude factor for animation
          probability += amplitudeScale * 0.8 * Math.exp(-0.3 * distance * distance);
        }
      }
      
      // Add tiny random noise for visual interest
      probability += 0.002 * Math.random();
      
      return {
        x: i,
        probability: probability
      };
    });
    
    setWaveFunctionData(data);
    return data;
  }, [possibleStates]);
  
  // Simulate Hadamard gates on exponent register
  const simulateHadamard = useCallback(() => {
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      // Apply Hadamard to the exponent register only (first 8 qubits)
      for (let i = 0; i < exponentQubits; i++) {
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
    
    // Update state vector based on tensor product of qubit states
    const updatedQubitStates = Array.from({ length: exponentQubits }, (_, i) => ({
      alpha: { real: 1/Math.sqrt(2), imag: 0 },
      beta: { real: 1/Math.sqrt(2), imag: 0 }
    }));
    
    // Calculate tensor product for full state vector
    const newStateVector = calculateTensorProduct(updatedQubitStates, exponentQubits);
    setStateVector(newStateVector);
    
    // Optionally apply QFT to this state vector to show it's not periodic yet
    setQftStateVector(applyQFT(newStateVector, exponentQubits));
  }, [exponentQubits]);
  
  // Simulate modular exponentiation f(x) = 2^x mod 15
  const simulateModularExponentiation = useCallback(() => {
    // For visualization, we'll just update the function register qubits
    // to show they're now in a superposition/entangled state
    
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      // Update function register qubits to show entanglement
      for (let i = exponentQubits; i < totalQubits; i++) {
        // Set to a superposition state to visualize entanglement
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
    
    // Generate a state vector with period 4 (for 2^x mod 15)
    const periodicStateVector = generatePeriodicStateVector(exponentQubits, 4);
    setStateVector(periodicStateVector);
  }, [exponentQubits, totalQubits, generatePeriodicStateVector]);
  
  // Simulate measurement of function register
  const simulateRegisterMeasurement = useCallback(() => {
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      // Measure function register (last 4 qubits) to definite states
      for (let i = exponentQubits; i < totalQubits; i++) {
        // For this simulation, we'll collapse to |0⟩ or |1⟩ randomly
        const measureTo0 = Math.random() < 0.5;
        
        newStates[i] = measureTo0 
          ? { alpha: { real: 1, imag: 0 }, beta: { real: 0, imag: 0 } }
          : { alpha: { real: 0, imag: 0 }, beta: { real: 1, imag: 0 } };
      }
      
      return newStates;
    });
    
    // The state vector is already periodic from the modular exponentiation step
    // No need to update it again here
  }, [exponentQubits, totalQubits]);
  
  // Simulate Quantum Fourier Transform on exponent register with detailed substeps
  const simulateQFT = useCallback(() => {
    // Reset QFT substep counter
    setQftSubstep(0);
    
    // Set initial state for QFT
    setQubitStates(prevStates => {
      return [...prevStates];
    });
    
    // Set QFT as the current step
    setCurrentStep('qft');
    
    // Set the period (for our simulation of factoring 15, r=4)
    const period = 4;
    setDetectedPeriod(period);
    
    // Pre-compute final wave function for later display
    const waveData = generateWaveFunction(period);
    
    // Start the QFT animation
    setQftRunning(false); // Start paused to let user control
  }, [generateWaveFunction]);
  
  // Function to step through QFT manually
  const stepQFT = useCallback(() => {
    if (qftSubstep >= totalQftSubsteps - 1) {
      // QFT is done, display final results
      const period = 4;
      const waveData = generateWaveFunction(period);
      setWaveFunctionData(waveData);
      
      // Update QFT state vector (final state)
      setQftStateVector(applyQFT(stateVector, exponentQubits));
      return;
    }
    
    setQftSubstep(prev => {
      const nextStep = prev + 1;
      
      // Apply appropriate phase rotation based on the substep
      setQubitStates(prevStates => {
        const newStates = [...prevStates];
        
        // Modify qubit states during QFT (similar to existing code)
        // ... (your existing QFT qubit state update code) ...
        
        // Determine which rotation to apply based on substep
        if (nextStep === 1) {
          // Hadamard on first qubit
          newStates[0] = {
            alpha: { real: 1/Math.sqrt(2), imag: 0 },
            beta: { real: 1/Math.sqrt(2), imag: 0 }
          };
        } else if (nextStep >= 2 && nextStep <= 8) {
          // Controlled phase rotations between qubit 0 and others
          const controlQubit = 0;
          const targetQubit = nextStep - 1;
          const phaseAngle = Math.PI / Math.pow(2, targetQubit - controlQubit);
          
          // Only apply if target qubit is within range
          if (targetQubit < exponentQubits) {
            // Apply controlled phase rotation
            // We're just demonstrating the effect visually on the target qubit
            const angle = (nextStep - 1) * 45; // Visual representation for demonstration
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
          // Hadamard on second qubit
          newStates[1] = {
            alpha: { real: 1/Math.sqrt(2), imag: 0 },
            beta: { real: 1/Math.sqrt(2), imag: 0 }
          };
        } else if (nextStep >= 10 && nextStep <= 16) {
          // Controlled phase rotations between qubit 1 and others
          const controlQubit = 1;
          const targetQubit = nextStep - 8;
          const phaseAngle = Math.PI / Math.pow(2, targetQubit - controlQubit);
          
          // Only apply if target qubit is within range
          if (targetQubit < exponentQubits) {
            // Apply controlled phase rotation visually
            const angle = (nextStep - 9) * 45; // Visual representation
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
          // Continue with rest of rotations (simplified for visualization)
          for (let i = 2; i < exponentQubits - 1; i++) {
            const angle = i * 36; // Different angles for visual effect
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
          // Final Hadamard gates
          for (let i = 2; i < exponentQubits; i++) {
            newStates[i] = {
              alpha: { real: 1/Math.sqrt(2), imag: 0 },
              beta: { real: 1/Math.sqrt(2), imag: 0 }
            };
          }
        }
        
        return newStates;
      });
      
      // Update the wave function data at each step to show gradual changes
      // Generate wave data with varying visibility based on the step
      const completionRatio = nextStep / totalQftSubsteps;
      const period = 4;
      
      if (nextStep < 5) {
        // First few steps - barely visible peaks
        setWaveFunctionData(generateWaveFunction(period, 0.1 * completionRatio));
      } else if (nextStep < 10) {
        // Next steps - slightly more visible
        setWaveFunctionData(generateWaveFunction(period, 0.3 * completionRatio));
      } else if (nextStep < 15) {
        // Middle steps - medium visibility
        setWaveFunctionData(generateWaveFunction(period, 0.6 * completionRatio));
      } else if (nextStep < 19) {
        // Later steps - almost fully visible
        setWaveFunctionData(generateWaveFunction(period, 0.8 * completionRatio));
      } else {
        // Final step - fully visible
        setWaveFunctionData(generateWaveFunction(period, 1.0));
      }
      
      // Update QFT state vector at each step
      // Note: In a real QFT, the state changes are more complex,
      // but this simplified visualization shows the gradual transformation
      setQftStateVector(applyPartialQFT(stateVector, exponentQubits, Math.ceil(exponentQubits * completionRatio)));
      
      return nextStep;
    });
  }, [qftSubstep, totalQftSubsteps, exponentQubits, generateWaveFunction, stateVector]);
  
  // Function to play QFT animation automatically
  const playQFT = useCallback(() => {
    if (qftRunning) {
      return; // Already running
    }
    
    setQftRunning(true);
    
    const timer = setInterval(() => {
      setQftSubstep(prev => {
        if (prev >= totalQftSubsteps - 1) {
          clearInterval(timer);
          setQftRunning(false);
          return prev;
        }
        
        // Apply the next QFT step
        stepQFT();
        return prev + 1;
      });
    }, qftAnimationSpeed);
    
    // Cleanup
    return () => clearInterval(timer);
  }, [qftRunning, qftAnimationSpeed, stepQFT, totalQftSubsteps]);
  
  // Function to reset QFT animation
  const resetQFT = useCallback(() => {
    setQftSubstep(0);
    setQftRunning(false);
    setWaveFunctionData([]);
    
    // Reset qubit states to pre-QFT state
    setQubitStates(prevStates => {
      const newStates = [...prevStates];
      
      // Set all exponent register qubits to |+⟩ state (after Hadamard in modular exp)
      for (let i = 0; i < exponentQubits; i++) {
        newStates[i] = {
          alpha: { real: 1/Math.sqrt(2), imag: 0 },
          beta: { real: 1/Math.sqrt(2), imag: 0 }
        };
      }
      
      return newStates;
    });
    
    // Reset QFT state vector
    setQftStateVector([]);
  }, [exponentQubits]);
  
  // Simulate final measurement and classical post-processing
  const simulateFinalMeasurement = useCallback(() => {
    if (!waveFunctionData || waveFunctionData.length === 0) return;
    
    // Find the highest probability state
    const highestProbIndex = waveFunctionData.reduce(
      (maxIndex, data, currentIndex) => 
        data.probability > waveFunctionData[maxIndex].probability ? currentIndex : maxIndex, 
      0
    );
    
    setMeasurementResult(highestProbIndex);
    
    // Calculate factors (for 15, expect 3 and 5)
    const period = detectedPeriod || 4;
    
    // Calculate factors using period
    if (period % 2 === 0) {
      const a = Math.pow(2, period/2);
      const factor1 = math.gcd(a + 1, numberToFactor);
      const factor2 = math.gcd(a - 1, numberToFactor);
      
      // Check if we found non-trivial factors
      if (factor1 > 1 && factor1 < numberToFactor && factor2 > 1 && factor2 < numberToFactor) {
        setFactors([factor1, factor2]);
      }
    }
    
  }, [waveFunctionData, detectedPeriod, numberToFactor]);
  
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
  
  // Initialize the simulation
  useEffect(() => {
    // Initialize qubit states
    setQubitStates(initializeRegister(totalQubits));
    
    // Initialize empty state vector (all zeros except |0...0⟩ = 1)
    const initialStateVector = Array(Math.pow(2, exponentQubits)).fill().map(() => ({ real: 0, imag: 0 }));
    initialStateVector[0] = { real: 1, imag: 0 };
    setStateVector(initialStateVector);
    
    // Pre-generate empty wave function data with minimal baseline values
    const emptyData = Array.from({ length: possibleStates }, (_, i) => ({
      x: i,
      probability: 0.001 + (0.001 * Math.random()) // Tiny non-zero values
    }));
    setWaveFunctionData(emptyData);
    
  }, [totalQubits, possibleStates, exponentQubits, initializeRegister]);

  // Check if QFT is complete
  const isQftComplete = qftSubstep >= totalQftSubsteps - 1;

  // Toggle between standard and detailed view
  const toggleVisualizationMode = () => {
    setVisualizationMode(prevMode => 
      prevMode === 'standard' ? 'detailed' : 'standard'
    );
  };

  return (
    <div className="max-w-full mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Advanced Shor's Algorithm Simulation</h1>
        <p className="mt-2 text-gray-600">
          Factoring {numberToFactor} using quantum period finding with full state vector visualization
        </p>
        <div className="mt-2 flex justify-center space-x-2">
          <button
            onClick={toggleVisualizationMode}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200"
          >
            <RefreshCw size={16} className="mr-1" />
            {visualizationMode === 'standard' ? 'Switch to Detailed View' : 'Switch to Standard View'}
          </button>
        </div>
      </div>
      
      {/* Redesigned Layout for Better Visibility */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column: Controls and Algorithm Steps */}
        <div className="col-span-3 space-y-4 sticky top-4 self-start">
          {/* Controls */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Controls</h2>
            
            <div className="space-y-4">
              <div className="text-center py-2 px-4 rounded-lg bg-blue-50 border border-blue-200">
                <span className="font-medium">Current Step:</span>
                <div className="mt-1 text-lg text-blue-700">{stepExplanations[currentStep]?.title || "Unknown"}</div>
              </div>
              
              <button
                onClick={stepForward}
                disabled={currentStep === algorithmSteps[algorithmSteps.length - 1] || isSimulating}
                className={`w-full px-4 py-3 rounded-lg text-white text-lg font-medium ${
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
                className={`w-full px-4 py-3 rounded-lg text-lg font-medium ${
                  isSimulating
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-red-100 text-red-600 hover:bg-red-200'
                }`}
              >
                Reset
              </button>
            </div>
          </div>
          
          {/* Algorithm Steps */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Algorithm Steps</h2>
            
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {algorithmSteps.map((step, index) => (
                <div 
                  key={step} 
                  className={`border rounded-lg p-4 ${
                    currentStep === step ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <h3 className={`font-medium ${currentStep === step ? 'text-blue-800' : 'text-gray-700'}`}>
                    {index + 1}. {stepExplanations[step]?.title || "Unknown Step"}
                  </h3>
                  <p className={`mt-2 text-sm ${currentStep === step ? 'text-blue-600' : 'text-gray-600'}`}>
                    {stepExplanations[step]?.content}
                  </p>
                  
                  {currentStep === step && (
                    <div className="mt-3 pt-2 border-t border-blue-200">
                      <p className="text-sm text-blue-700 font-medium">Current Step</p>
                      
                      {/* Step-specific additional details */}
                      {step === 'qft' && (
                        <div className="mt-2 text-xs text-blue-600">
                          <p>QFT Progress: {Math.round((qftSubstep / (totalQftSubsteps - 1)) * 100)}%</p>
                          <p className="mt-1">{qftExplanations[qftSubstep]}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* State Vector Explanation */}
          {visualizationMode === 'detailed' && (
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Quantum State Representation</h2>
              
              <TensorProductExplainer qubitStates={qubitStates} numQubits={exponentQubits} />
              
              <QFTExplainer 
                isExpanded={isQftExplainerExpanded} 
                toggleExpand={() => setIsQftExplainerExpanded(!isQftExplainerExpanded)} 
              />
              
              <PhaseColorLegend />
            </div>
          )}
        </div>
        
        {/* Middle and Right Columns: Visualizations */}
        <div className="col-span-9 space-y-4">
          {/* New: Side-by-Side Comparison of State Vector and QFT Output */}
          {visualizationMode === 'detailed' && (
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">
                State Vector Visualization
                <InfoTooltip
                  title="State Vector"
                  content="The state vector represents the quantum state as a list of complex amplitudes. Each amplitude corresponds to a basis state from |00000000⟩ to |11111111⟩. The QFT transforms this state vector to reveal periodic patterns."
                />
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <StateVectorVisualization 
                    stateVector={stateVector} 
                    title="Input State Vector"
                  />
                  <div className="text-sm text-center text-gray-600 mt-2">
                    {currentStep === 'initialization' ? (
                      <p>All qubits in |0⟩ state, so only the |00000000⟩ amplitude is non-zero</p>
                    ) : currentStep === 'hadamard' ? (
                      <p>Uniform superposition - all basis states have equal amplitude</p>
                    ) : currentStep === 'modularExp' || currentStep === 'measurement' ? (
                      <p>After modular exponentiation, the state vector shows periodic structure (period r=4)</p>
                    ) : (
                      <p>The periodic structure in the state vector is used as input to the QFT</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <StateVectorVisualization 
                    stateVector={qftStateVector} 
                    title="After QFT Transform"
                    highlightBin={measurementResult}
                  />
                  <div className="text-sm text-center text-gray-600 mt-2">
                    {currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' || currentStep === 'measurement' ? (
                      <p>QFT has not been applied yet</p>
                    ) : currentStep === 'qft' ? (
                      <p>QFT transforming the state vector - peaks emerging at multiples of 256/4 = 64</p>
                    ) : (
                      <p>After QFT, peaks appear at positions 0, 64, 128, 192 (multiples of 256/4)</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Period calculation explanation */}
              {(currentStep === 'qft' || currentStep === 'finalMeasurement') && detectedPeriod && (
                <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <h3 className="font-medium text-indigo-800 mb-2">How QFT Reveals the Period</h3>
                  <div className="text-sm text-indigo-700">
                    <p>
                      When the input state has period <strong>r = {detectedPeriod}</strong>, the QFT creates peaks at positions that are multiples of <strong>N/r = {Math.pow(2, exponentQubits)}/{detectedPeriod} = {Math.pow(2, exponentQubits)/detectedPeriod}</strong>.
                    </p>
                    <p className="mt-2">
                      Therefore, peaks appear at positions: 0, {Math.pow(2, exponentQubits)/detectedPeriod}, {2 * Math.pow(2, exponentQubits)/detectedPeriod}, {3 * Math.pow(2, exponentQubits)/detectedPeriod}, ...
                    </p>
                    <p className="mt-2">
                      By measuring one of these peak positions and using continued fractions, we can extract the period r = {detectedPeriod}.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* QFT Wave Pattern (appears after QFT step) */}
          {(currentStep === 'qft' || currentStep === 'finalMeasurement') && (
            <div className="bg-white p-4 rounded-lg shadow-md">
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
                      <li><strong>Interference pattern</strong> (steps 19-20) - Peaks emerge at positions related to period r=4</li>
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
                stateVector={stateVector}
                qftStateVector={qftStateVector}
              />
            </div>
          )}
          
          {/* Register Visualizations */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Quantum Registers</h2>
            
            {/* Tabs for Exponent and Function Register */}
            <div className="flex border-b mb-4">
              <button 
                onClick={() => setActiveRegisterTab('exponent')}
                className={`px-4 py-2 ${activeRegisterTab === 'exponent' 
                  ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'}`}
              >
                Exponent Register (8 qubits)
              </button>
              <button 
                onClick={() => setActiveRegisterTab('function')}
                className={`px-4 py-2 ${activeRegisterTab === 'function' 
                  ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
                  : 'text-gray-500 hover:text-gray-700'}`}
              >
                Function Register (4 qubits)
              </button>
            </div>
            
            {/* Exponent Register - More compact grid */}
            {activeRegisterTab === 'exponent' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Array.from({ length: 8 }, (_, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border p-3 flex flex-col">
                    <div className="text-center mb-1 font-medium">
                      Qubit {index}
                    </div>
                    <div className="flex-1 h-32 md:h-40"> 
                      <Bloch3D 
                        state={qubitStates[index]} 
                        previousState={null}
                      />
                    </div>
                    <div className="mt-1 text-xs text-gray-600">
                      <div className="grid grid-cols-2 gap-1">
                        <div>α = {formatComplex(qubitStates[index]?.alpha)}</div>
                        <div>β = {formatComplex(qubitStates[index]?.beta)}</div>
                        
                        {/* Amplitude and Phase Information */}
                        {(() => {
                          if (!qubitStates[index]) return null;
                          
                          const alphaSquared = Math.pow(qubitStates[index].alpha.real, 2) + Math.pow(qubitStates[index].alpha.imag, 2);
                          const betaSquared = Math.pow(qubitStates[index].beta.real, 2) + Math.pow(qubitStates[index].beta.imag, 2);
                          
                          return (
                            <>
                              <div>|0⟩: {(alphaSquared * 100).toFixed(1)}%</div>
                              <div>|1⟩: {(betaSquared * 100).toFixed(1)}%</div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Function Register */}
            {activeRegisterTab === 'function' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border p-3 flex flex-col">
                    <div className="text-center mb-1 font-medium">
                      Qubit {index + 8}
                    </div>
                    <div className="flex-1 h-32 md:h-40"> 
                      <Bloch3D 
                        state={qubitStates[index + 8]} 
                        previousState={null}
                      />
                    </div>
                    <div className="mt-1 text-xs text-gray-600">
                      <div className="grid grid-cols-2 gap-1">
                        <div>α = {formatComplex(qubitStates[index + 8]?.alpha)}</div>
                        <div>β = {formatComplex(qubitStates[index + 8]?.beta)}</div>
                        
                        {/* Amplitude and Phase Information */}
                        {(() => {
                          if (!qubitStates[index + 8]) return null;
                          
                          const alphaSquared = Math.pow(qubitStates[index + 8].alpha.real, 2) + Math.pow(qubitStates[index + 8].alpha.imag, 2);
                          const betaSquared = Math.pow(qubitStates[index + 8].beta.real, 2) + Math.pow(qubitStates[index + 8].beta.imag, 2);
                          
                          return (
                            <>
                              <div>|0⟩: {(alphaSquared * 100).toFixed(1)}%</div>
                              <div>|1⟩: {(betaSquared * 100).toFixed(1)}%</div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Circuit Diagram (enhanced) */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">
              Algorithm Circuit Structure
              <InfoTooltip
                title="Quantum Circuit"
                content="This is a simplified representation of the quantum circuit for Shor's algorithm. In a real implementation, the modular exponentiation step would be built from many elementary gates."
              />
            </h2>
            
            <div className="overflow-auto">
              <svg width="800" height="280" className="mx-auto">
                {/* Background */}
                <rect x="0" y="0" width="800" height="280" fill="#f8fafc" />
                
                {/* Qubit lines */}
                {Array.from({ length: 12 }, (_, i) => (
                  <line 
                    key={`line-${i}`}
                    x1="50" 
                    y1={40 + i * 20} 
                    x2="750" 
                    y2={40 + i * 20} 
                    stroke="#94a3b8" 
                    strokeWidth="1"
                  />
                ))}
                
                {/* Labels */}
                {Array.from({ length: 8 }, (_, i) => (
                  <text 
                    key={`label-exp-${i}`}
                    x="30" 
                    y={44 + i * 20} 
                    fill="#1e293b" 
                    fontSize="12"
                    textAnchor="end"
                  >
                    |x{i}⟩
                  </text>
                ))}
                
                {Array.from({ length: 4 }, (_, i) => (
                  <text 
                    key={`label-func-${i}`}
                    x="30" 
                    y={44 + (i + 8) * 20} 
                    fill="#1e293b" 
                    fontSize="12"
                    textAnchor="end"
                  >
                    |f{i}⟩
                  </text>
                ))}
                
                {/* Hadamard gates */}
                {Array.from({ length: 8 }, (_, i) => (
                  <rect 
                    key={`h-gate-${i}`}
                    x="100" 
                    y={30 + i * 20} 
                    width="20" 
                    height="20" 
                    fill={currentStep === 'initialization' ? "#94a3b8" : "#3b82f6"} 
                    stroke="#1e40af"
                    strokeWidth="1"
                    rx="2"
                  />
                ))}
                
                {Array.from({ length: 8 }, (_, i) => (
                  <text 
                    key={`h-label-${i}`}
                    x="110" 
                    y={44 + i * 20} 
                    fill="white" 
                    fontSize="12"
                    textAnchor="middle"
                  >
                    H
                  </text>
                ))}
                
                {/* Modular Exponentiation Box */}
                <rect 
                  x="200" 
                  y="20" 
                  width="100" 
                  height="240" 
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
                  fontSize="14"
                  textAnchor="middle"
                >
                  Modular
                </text>
                <text 
                  x="250" 
                  y="165" 
                  fill={currentStep === 'initialization' || currentStep === 'hadamard' ? "#64748b" : "#16a34a"}
                  fontSize="14"
                  textAnchor="middle"
                >
                  Exponentiation
                </text>
                
                {/* Measurement of function register */}
                {Array.from({ length: 4 }, (_, i) => (
                  <rect 
                    key={`meas-func-${i}`}
                    x="350" 
                    y={30 + (i + 8) * 20} 
                    width="20" 
                    height="20" 
                    fill={currentStep === 'initialization' || currentStep === 'hadamard' || currentStep === 'modularExp' ? "#94a3b8" : "#f59e0b"} 
                    stroke="#b45309"
                    strokeWidth="1"
                    rx="2"
                  />
                ))}
                
                {Array.from({ length: 4 }, (_, i) => (
                  <text 
                    key={`meas-label-${i}`}
                    x="360" 
                    y={44 + (i + 8) * 20} 
                    fill="white" 
                    fontSize="12"
                    textAnchor="middle"
                  >
                    M
                  </text>
                ))}
                
                {/* QFT Box */}
                <rect 
                  x="450" 
                  y="20" 
                  width="80" 
                  height="170" 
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
                
                {/* Final Measurement */}
                {Array.from({ length: 8 }, (_, i) => (
                  <rect 
                    key={`meas-final-${i}`}
                    x="600" 
                    y={30 + i * 20} 
                    width="20" 
                    height="20" 
                    fill={currentStep === 'finalMeasurement' ? "#ef4444" : "#94a3b8"} 
                    stroke={currentStep === 'finalMeasurement' ? "#b91c1c" : "#64748b"}
                    strokeWidth="1"
                    rx="2"
                  />
                ))}
                
                {Array.from({ length: 8 }, (_, i) => (
                  <text 
                    key={`meas-final-label-${i}`}
                    x="610" 
                    y={44 + i * 20} 
                    fill="white" 
                    fontSize="12"
                    textAnchor="middle"
                  >
                    M
                  </text>
                ))}
                
                {/* Classical Processing */}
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
                  fontSize="10"
                  textAnchor="middle"
                >
                  Classical
                </text>
                <text 
                  x="705" 
                  y="105" 
                  fill={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                  fontSize="10"
                  textAnchor="middle"
                >
                  Post-
                </text>
                <text 
                  x="705" 
                  y="120" 
                  fill={currentStep === 'finalMeasurement' ? "#0f172a" : "#64748b"}
                  fontSize="10"
                  textAnchor="middle"
                >
                  Processing
                </text>
                
                {/* Step indicators */}
                {currentStep === 'hadamard' && (
                  <circle cx="110" cy="10" r="8" fill="#3b82f6" />
                )}
                {currentStep === 'modularExp' && (
                  <circle cx="250" cy="10" r="8" fill="#22c55e" />
                )}
                {currentStep === 'measurement' && (
                  <circle cx="360" cy="10" r="8" fill="#f59e0b" />
                )}
                {currentStep === 'qft' && (
                  <circle cx="490" cy="10" r="8" fill="#8b5cf6" />
                )}
                {currentStep === 'finalMeasurement' && (
                  <circle cx="610" cy="10" r="8" fill="#ef4444" />
                )}
              </svg>
            </div>
          </div>
          
          {/* Results Panel - shown after final measurement */}
          {currentStep === 'finalMeasurement' && (
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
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
                      <p className="font-medium text-green-800 mb-2">Why do we see peaks at 0, 64, 128, and 192?</p>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                        <li>When a quantum state has a <strong>hidden period r</strong>, the QFT creates peaks at positions: 0, Q/r, 2Q/r, 3Q/r, ..., (r-1)Q/r</li>
                        <li>With 8 qubits, our total range Q = 2^8 = 256</li>
                        <li>We see peaks at 0, 64, 128, 192</li>
                        <li>These are exactly at multiples of 64 (0×64, 1×64, 2×64, 3×64)</li>
                      </ul>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg mt-3">
                      <p className="font-medium text-green-800 mb-2">How we calculate r=4 from these peaks:</p>
                      <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700">
                        <li>The distance between peaks is 64</li>
                        <li>If peaks are at multiples of Q/r, then Q/r = 64</li>
                        <li>Solving for r: r = Q/64 = 256/64 = 4</li>
                      </ol>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg mt-3">
                      <p className="font-medium text-green-800 mb-2">Understanding the values of x in 2^x mod 15:</p>
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="bg-green-100">
                              <th className="px-2 py-1 border">x</th>
                              <th className="px-2 py-1 border">2^x</th>
                              <th className="px-2 py-1 border">2^x mod 15</th>
                              <th className="px-2 py-1 border">Notes</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr><td className="px-2 py-1 border text-center">0</td><td className="px-2 py-1 border">1</td><td className="px-2 py-1 border text-center">1</td><td className="px-2 py-1 border">Starting value</td></tr>
                            <tr><td className="px-2 py-1 border text-center">1</td><td className="px-2 py-1 border">2</td><td className="px-2 py-1 border text-center">2</td><td className="px-2 py-1 border"></td></tr>
                            <tr><td className="px-2 py-1 border text-center">2</td><td className="px-2 py-1 border">4</td><td className="px-2 py-1 border text-center">4</td><td className="px-2 py-1 border"></td></tr>
                            <tr><td className="px-2 py-1 border text-center">3</td><td className="px-2 py-1 border">8</td><td className="px-2 py-1 border text-center">8</td><td className="px-2 py-1 border"></td></tr>
                            <tr><td className="px-2 py-1 border text-center font-medium">4</td><td className="px-2 py-1 border">16</td><td className="px-2 py-1 border text-center font-medium">1</td><td className="px-2 py-1 border font-medium">Pattern repeats - period r=4</td></tr>
                            <tr><td className="px-2 py-1 border text-center">5</td><td className="px-2 py-1 border">32</td><td className="px-2 py-1 border text-center">2</td><td className="px-2 py-1 border">(Same as x=1)</td></tr>
                            <tr><td className="px-2 py-1 border text-center">6</td><td className="px-2 py-1 border">64</td><td className="px-2 py-1 border text-center">4</td><td className="px-2 py-1 border">(Same as x=2)</td></tr>
                            <tr><td className="px-2 py-1 border text-center">7</td><td className="px-2 py-1 border">128</td><td className="px-2 py-1 border text-center">8</td><td className="px-2 py-1 border">(Same as x=3)</td></tr>
                            <tr><td className="px-2 py-1 border text-center font-medium">8</td><td className="px-2 py-1 border">256</td><td className="px-2 py-1 border text-center font-medium">1</td><td className="px-2 py-1 border font-medium">Second repeat - confirms r=4</td></tr>
                          </tbody>
                        </table>
                      </div>
                      <p className="mt-2 text-sm text-gray-700">
                        The quantum part of Shor's algorithm finds this period r=4 by creating a superposition of all possible x values, applying the function 2^x mod 15 to this superposition, and using QFT to extract the periodic pattern.
                      </p>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg mt-3">
                      <p className="font-medium text-green-800 mb-2">Alternative calculation from measured value {measurementResult}:</p>
                      <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700">
                        <li>If {measurementResult} is a peak, then {measurementResult} = j × (Q/r) for some integer j</li>
                        <li>{measurementResult}/256 = j/r</li>
                        <li>{measurementResult === 192 ? '192/256 = 3/4' : measurementResult === 64 ? '64/256 = 1/4' : measurementResult === 128 ? '128/256 = 2/4 = 1/2' : '0/256 = 0/4 = 0'}</li>
                        <li>Since this fraction can't be simplified further, r must be 4</li>
                      </ol>
                    </div>
                    
                    <div className="bg-indigo-50 p-4 rounded-lg mt-3">
                      <p className="font-medium text-indigo-800 mb-2">QFT Resolution Requirement:</p>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                        <li>In Shor's algorithm, after creating a superposition, we perform a Quantum Fourier Transform (QFT) to extract the period of the function f(x) = a^x mod N.</li>
                        <li>To do this accurately, we need a register (with Q possibilities) that is large enough—specifically, Q must be a power of 2 that is at least as large as N².</li>
                        <li><strong>For Factoring 15:</strong> Since N = 15, we compute: N² = 15² = 225.</li>
                        <li>We need Q ≥ 225, and Q must be a power of 2 (because that makes the QFT easier to implement).</li>
                        <li>The smallest power of 2 that meets this is: 2^8 = 256.</li>
                        <li><strong>Number of Qubits:</strong> Because each qubit doubles the number of possibilities, 8 qubits give us 2^8 = 256 possibilities, which satisfies the requirement.</li>
                      </ul>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg mt-3">
                      <p className="font-medium text-blue-800 mb-2">Why we use 8+4 qubits in this simulation:</p>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                        <li><strong>8 qubits in exponent register:</strong> Give us 2^8 = 256 possible states, which is sufficient to find the period (r=4) when factoring 15</li>
                        <li><strong>4 qubits in function register:</strong> Needed to store the results of calculating 2^x mod 15, which requires at least 4 qubits (since 15 needs 4 bits to represent)</li>
                        <li>In a real-world scenario factoring large numbers like those used in RSA (e.g., 2048 bits), we would need thousands of qubits</li>
                      </ul>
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
                        Using the period r=4 (which is even), we calculate: <br/>
                        gcd(2^(r/2) - 1, 15) = gcd(2^2 - 1, 15) = gcd(3, 15) = 3 <br/>
                        gcd(2^(r/2) + 1, 15) = gcd(2^2 + 1, 15) = gcd(5, 15) = 5 <br/>
                        These are the prime factors of 15.
                      </p>
                    </div>
                  ) : (
                    <p className="text-orange-600">No non-trivial factors found</p>
                  )}
                </div>
                
                {/* Explanation of the Connection Between Bloch Sphere and QFT */}
                <div className="mt-6 bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h3 className="font-medium text-purple-800 mb-2">
                    Connecting Bloch Sphere Visualization to QFT Results
                  </h3>
                  <div className="text-sm text-purple-700">
                    <p className="mb-2">
                      The Bloch sphere visualization and the QFT results are connected in a fundamental way:
                    </p>
                    <ol className="list-decimal pl-5 space-y-1 mb-3">
                      <li>Each qubit's <strong>phase</strong> (position on the equator of the Bloch sphere) contributes to the global phase pattern in the state vector</li>
                      <li>The <strong>tensor product</strong> of all qubit states forms the full quantum state vector (with 256 complex amplitudes)</li>
                      <li>The <strong>QFT</strong> transforms this state vector, revealing the periodic structure through interference between amplitudes</li>
                    </ol>
                    
                    <div className="bg-white p-3 rounded border">
                      <p className="font-medium mb-1">Key Insight:</p>
                      <p>
                        The periodicity in the function f(x) = 2^x mod 15 creates a specific pattern of phases across the 8 qubits. 
                        When the QFT is applied, these phases combine to create constructive interference at positions 0, 64, 128, and 192, 
                        allowing us to identify the period r=4.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* About Shor's Algorithm */}
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
            <h2 className="text-lg font-semibold text-indigo-800 mb-3">About Shor's Algorithm</h2>
            <div className="text-sm text-indigo-700 space-y-2">
              <p>
                Shor's algorithm is a quantum algorithm for integer factorization, formulated by Peter Shor in 1994. 
              </p>
              <p>
                The algorithm finds the prime factors of a composite number exponentially faster than the best known classical algorithm.
              </p>
              <p>
                This gives it the potential to break RSA encryption, which relies on the difficulty of factoring large numbers.
              </p>
              <p>
                The key quantum advantage comes from the ability to:
              </p>
              <ol className="list-decimal pl-5 mt-1">
                <li>Create superpositions of all possible inputs</li>
                <li>Apply functions to all inputs simultaneously</li>
                <li>Use the Quantum Fourier Transform to efficiently extract periodic patterns</li>
                <li>Achieve exponential speedup over classical algorithms</li>
              </ol>
            </div>
          </div>
          
          {/* New: Mathematical Details Panel (for advanced users) */}
          {visualizationMode === 'detailed' && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">Advanced Mathematical Details</h2>
                <InfoTooltip
                  title="Mathematical Foundation"
                  content="This section provides the mathematical details underlying Shor's algorithm and the relationship between individual qubit states and the full quantum state."
                  direction="right"
                />
              </div>
              
              <div className="mt-3 space-y-4">
                <div className="bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-gray-700 mb-2">From Bloch Sphere to State Vector</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Each qubit's state on the Bloch sphere can be written as:
                  </p>
                  <p className="font-mono text-sm bg-gray-50 p-2 rounded">
                    |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    The full 8-qubit state is the tensor product:
                  </p>
                  <p className="font-mono text-sm bg-gray-50 p-2 rounded">
                    |Ψ⟩ = |ψ₀⟩ ⊗ |ψ₁⟩ ⊗ |ψ₂⟩ ⊗ |ψ₃⟩ ⊗ |ψ₄⟩ ⊗ |ψ₅⟩ ⊗ |ψ₆⟩ ⊗ |ψ₇⟩
                  </p>
                </div>
                
                <div className="bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-gray-700 mb-2">QFT Mathematical Definition</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    The QFT transforms basis states according to:
                  </p>
                  <p className="font-mono text-sm bg-gray-50 p-2 rounded">
                    QFT|j⟩ = (1/√N) ∑<sub>k=0</sub><sup>N-1</sup> e<sup>2πijk/N</sup>|k⟩
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    For a state with period r, the QFT creates a superposition with peaks at multiples of N/r.
                  </p>
                </div>
                
                <div className="bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-gray-700 mb-2">Shor's Algorithm Complexity</h3>
                  <ul className="list-disc pl-5 text-sm text-gray-600">
                    <li>Classical integer factorization: O(e^(log N)^(1/3)) time</li>
                    <li>Shor's algorithm: O((log N)^3) time</li>
                    <li>Quantum resource requirements: O(log N) qubits</li>
                  </ul>
                  <p className="text-sm text-gray-600 mt-2">
                    This exponential speedup threatens cryptographic systems like RSA that rely on the hardness of factoring.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* New: Step-by-Step Bridging Explanation */}
          {visualizationMode === 'detailed' && (
            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mt-4">
              <h2 className="text-lg font-semibold text-yellow-800 mb-3">
                Bridging Individual Qubits to Global Quantum Effects
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-yellow-700 mb-2">Individual Qubit View</h3>
                  <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                    <li>Each qubit has its own Bloch sphere representation</li>
                    <li>The arrow position shows amplitude and phase values</li>
                    <li>Phase is the angle around the equator (φ)</li>
                    <li>Amplitude ratio between |0⟩ and |1⟩ is determined by the angle from the z-axis (θ)</li>
                  </ul>
                </div>
                
                <div className="bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-yellow-700 mb-2">Global State Vector View</h3>
                  <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                    <li>The full state vector has 2^8 = 256 complex amplitudes</li>
                    <li>Each amplitude corresponds to one computational basis state</li>
                    <li>Periodicity appears as patterns in these 256 amplitudes</li>
                    <li>QFT transforms these patterns into distinct peaks</li>
                  </ul>
                </div>
                
                <div className="col-span-1 md:col-span-2 bg-white p-3 rounded shadow-sm border">
                  <h3 className="text-md font-medium text-yellow-700 mb-2">
                    The Connection - How Individual Qubit Phases Create Periodic Patterns
                  </h3>
                  <ol className="list-decimal pl-5 text-sm text-gray-600 space-y-1">
                    <li>When we apply the function f(x) = 2^x mod 15 to a superposition of all x values, the output is periodic with r=4</li>
                    <li>This periodic function encodes a specific pattern of phases across the 8 qubits in the exponent register</li>
                    <li>Each individual qubit rotates on its Bloch sphere in a way that contributes to this global pattern</li>
                    <li>The QFT analyzes how these individual qubit rotations combine at different frequencies</li>
                    <li>At frequencies that match the period (multiples of 256/4 = 64), constructive interference creates peaks</li>
                    <li>At other frequencies, destructive interference minimizes amplitude</li>
                  </ol>
                  <p className="mt-2 text-sm text-gray-600">
                    This is why we simultaneously need both views: the individual qubit view shows the local quantum state, 
                    while the state vector and QFT view reveal the global quantum pattern that emerges from these local states.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvShorsAlgorithmSimulation;