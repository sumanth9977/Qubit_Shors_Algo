import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Bloch3D from './Bloch3D';

// Complex arithmetic helpers for accurate quantum operations
const complexMultiply = (z1, z2) => ({
  real: z1.real * z2.real - z1.imag * z2.imag,
  imag: z1.real * z2.imag + z1.imag * z2.real
});

const complexAdd = (z1, z2) => ({
  real: z1.real + z2.real,
  imag: z1.imag + z2.imag
});

const scalarMultiply = (scalar, z) => ({
  real: scalar * z.real,
  imag: scalar * z.imag
});

// Normalize state vector [alpha, beta]
const normalizeState = (state) => {
  const norm = Math.sqrt(
    state.alpha.real ** 2 + state.alpha.imag ** 2 +
    state.beta.real ** 2 + state.beta.imag ** 2
  );
  if (norm === 0) return state; // Avoid division by zero
  return {
    alpha: { real: state.alpha.real / norm, imag: state.alpha.imag / norm },
    beta: { real: state.beta.real / norm, imag: state.beta.imag / norm }
  };
};

// Apply 2x2 matrix to quantum state
const applyMatrix = (matrix, state) => {
  const newAlpha = complexAdd(
    complexMultiply(matrix[0][0], state.alpha),
    complexMultiply(matrix[0][1], state.beta)
  );
  const newBeta = complexAdd(
    complexMultiply(matrix[1][0], state.alpha),
    complexMultiply(matrix[1][1], state.beta)
  );
  return normalizeState({ alpha: newAlpha, beta: newBeta });
};

// Classical Gates
const classicalGates = {
  NOT: {
    name: 'NOT Gate',
    operation: (bit) => bit === 0 ? 1 : 0,
    description: 'Flips the bit from 0 to 1 or 1 to 0',
    truthTable: [
      { input: '0', output: '1' },
      { input: '1', output: '0' }
    ]
  },
  AND: {
    name: 'AND Gate',
    operation: (bit1, bit2) => bit1 && bit2 ? 1 : 0,
    description: 'Outputs 1 only if both inputs are 1',
    truthTable: [
      { input: '00', output: '0' },
      { input: '01', output: '0' },
      { input: '10', output: '0' },
      { input: '11', output: '1' }
    ]
  },
  OR: {
    name: 'OR Gate',
    operation: (bit1, bit2) => bit1 || bit2 ? 1 : 0,
    description: 'Outputs 1 if at least one input is 1',
    truthTable: [
      { input: '00', output: '0' },
      { input: '01', output: '1' },
      { input: '10', output: '1' },
      { input: '11', output: '1' }
    ]
  }
};

// Quantum Gates with accurate matrices
const quantumGates = {
  hadamard: {
    name: 'Hadamard',
    matrix: [
      [{ real: 1/Math.sqrt(2), imag: 0 }, { real: 1/Math.sqrt(2), imag: 0 }],
      [{ real: 1/Math.sqrt(2), imag: 0 }, { real: -1/Math.sqrt(2), imag: 0 }]
    ],
    description: 'Creates superposition - no classical equivalent',
    effect: 'Transforms |0⟩ to (|0⟩ + |1⟩)/√2 and |1⟩ to (|0⟩ - |1⟩)/√2'
  },
  pauliX: {
    name: 'Pauli-X',
    matrix: [
      [{ real: 0, imag: 0 }, { real: 1, imag: 0 }],
      [{ real: 1, imag: 0 }, { real: 0, imag: 0 }]
    ],
    description: 'Quantum equivalent of NOT gate',
    effect: 'Flips the amplitudes of |0⟩ and |1⟩'
  },
  pauliZ: {
    name: 'Pauli-Z',
    matrix: [
      [{ real: 1, imag: 0 }, { real: 0, imag: 0 }],
      [{ real: 0, imag: 0 }, { real: -1, imag: 0 }]
    ],
    description: 'Phase flip - no classical equivalent',
    effect: 'Changes the phase of |1⟩ state'
  },
  pauliY: {
    name: 'Pauli-Y',
    matrix: [
      [{ real: 0, imag: 0 }, { real: 0, imag: -1 }],
      [{ real: 0, imag: 1 }, { real: 0, imag: 0 }]
    ],
    description: 'Combined X and Z rotation - no classical equivalent',
    effect: 'Rotates the state around the Y-axis of the Bloch sphere'
  },
  s: {
    name: 'S Gate',
    matrix: [
      [{ real: 1, imag: 0 }, { real: 0, imag: 0 }],
      [{ real: 0, imag: 0 }, { real: 0, imag: 1 }]
    ],
    description: 'Phase gate - no classical equivalent',
    effect: 'Rotates the state by 90° around the Z-axis'
  }
};

// Parameterized Rotation Gates
const rotationGates = {
  rx: {
    name: 'Rx(θ)',
    description: 'Rotation around X-axis by angle θ',
    effect: 'Creates arbitrary superpositions with a phase shift'
  },
  ry: {
    name: 'Ry(θ)',
    description: 'Rotation around Y-axis by angle θ',
    effect: 'Creates arbitrary superpositions between |0⟩ and |1⟩'
  },
  rz: {
    name: 'Rz(φ)',
    description: 'Rotation around Z-axis by angle φ',
    effect: 'Applies a phase shift without changing probabilities'
  }
};

// State Evolution Graphs Component - Modified to be standalone
const StateEvolutionGraph = ({ quantumHistory }) => (
  <div className="bg-white p-6 rounded-lg shadow-md h-full">
    <h3 className="text-lg font-medium mb-4">Quantum State Evolution</h3>
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={quantumHistory}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="time" 
            label={{ value: 'Operations', position: 'bottom' }}
          />
          <YAxis 
            domain={[0, 1]} 
            label={{ value: 'Probability', angle: -90, position: 'left' }}
          />
          <Tooltip
            content={({ payload, label }) => {
              if (payload && payload.length) {
                return (
                  <div className="bg-white p-2 border rounded shadow">
                    <p>Operation: {payload[0].payload.operation}</p>
                    <p>|0⟩ Probability: {payload[0].payload.prob0.toFixed(3)}</p>
                    <p>|1⟩ Probability: {payload[0].payload.prob1.toFixed(3)}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Line 
            type="monotone" 
            dataKey="prob0" 
            stroke="#3b82f6" 
            name="|0⟩ probability"
          />
          <Line 
            type="monotone" 
            dataKey="prob1" 
            stroke="#8b5cf6" 
            name="|1⟩ probability"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
);

// Helper function to safely format complex numbers
const formatComplex = (num) => {
  if (num === undefined) return '0';
  
  if (typeof num === 'number') {
    return isNaN(num) ? '0' : num.toFixed(2);
  }
  
  const real = isNaN(num.real) ? 0 : num.real;
  const imag = isNaN(num.imag) ? 0 : num.imag;
  
  return `${real.toFixed(2)}${imag >= 0 ? ' + ' : ' - '}${Math.abs(imag).toFixed(2)}i`;
};

// Helper function to safely calculate probabilities
const calculateProb = (component) => {
  if (typeof component === 'number') {
    return isNaN(component) ? 0 : Math.pow(component, 2) * 100;
  }
  
  if (!component || isNaN(component.real) || isNaN(component.imag)) {
    return 0;
  }
  
  return (Math.pow(component.real, 2) + Math.pow(component.imag, 2)) * 100;
};

// Angle Slider Component
const AngleSlider = ({ value, onChange, label }) => (
  <div className="mt-2">
    <div className="flex justify-between items-center mb-1">
      <label className="text-sm font-medium">{label}: {value.toFixed(0)}°</label>
      <span className="text-xs text-gray-500">{(value * Math.PI / 180).toFixed(2)} rad</span>
    </div>
    <input
      type="range"
      min="0"
      max="360"
      step="1"
      value={value}
      onChange={e => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
    />
    <div className="flex justify-between text-xs text-gray-500">
      <span>0°</span>
      <span>90°</span>
      <span>180°</span>
      <span>270°</span>
      <span>360°</span>
    </div>
  </div>
);

// Main Component - Modified for a layout similar to ShorsAlgorithmSimulation
const QuantumClassicalComparisonOneQubit = () => {
  // New state to track active visualization
  const [activeVisualization, setActiveVisualization] = useState('quantum'); // Changed to default to quantum
  
  // Classical States
  const [classicalBit, setClassicalBit] = useState(0);
  const [classicalBit2, setClassicalBit2] = useState(0);
  const [classicalHistory, setClassicalHistory] = useState([
    { time: 0, value: 0, operation: 'Initial' }
  ]);

  // Quantum States
  const [quantumState, setQuantumState] = useState({
    alpha: { real: 1, imag: 0 },
    beta: { real: 0, imag: 0 }
  });
  const [previousQuantumState, setPreviousQuantumState] = useState(null);
  const [quantumHistory, setQuantumHistory] = useState([
    { time: 0, prob0: 1, prob1: 0, operation: 'Initial' }
  ]);

  // Rotation Angles (in degrees for UI, converted to radians for calculations)
  const [rxAngle, setRxAngle] = useState(0);
  const [ryAngle, setRyAngle] = useState(0);
  const [rzAngle, setRzAngle] = useState(0);

  // Reset Functions
  const resetClassicalBit = () => {
    setClassicalBit(0);
    setClassicalBit2(0);
    setClassicalHistory([{
      time: 0,
      value: 0,
      operation: 'Reset'
    }]);
  };

  const resetQuantumBit = () => {
    setPreviousQuantumState({...quantumState});
    setQuantumState({
      alpha: { real: 1, imag: 0 },
      beta: { real: 0, imag: 0 }
    });
    setQuantumHistory([{
      time: 0,
      prob0: 1,
      prob1: 0,
      operation: 'Reset'
    }]);
  };

  // Classical Operations
  const applyClassicalGate = (gateName) => {
    let newBit;
    if (gateName === 'NOT') {
      newBit = classicalGates.NOT.operation(classicalBit);
    } else {
      newBit = classicalGates[gateName].operation(classicalBit, classicalBit2);
    }
    setClassicalBit(newBit);
    setClassicalHistory(prev => [...prev, {
      time: prev.length,
      value: newBit,
      operation: `${gateName}(${classicalBit},${classicalBit2})`
    }]);
  };

  // Improved Quantum Gate Operations - Using matrix multiplication
  const applyQuantumGate = (gateName) => {
    // Store previous state for animation
    setPreviousQuantumState({...quantumState});
    
    let newState;
    
    // Use matrix multiplication for all standard gates
    if (quantumGates[gateName]) {
      newState = applyMatrix(quantumGates[gateName].matrix, quantumState);
    } else {
      // Fallback for unknown gates
      newState = normalizeState({ ...quantumState });
    }
    
    // Update state
    setQuantumState(newState);
    
    // Calculate probabilities for history
    const prob0 = Math.pow(newState.alpha.real, 2) + Math.pow(newState.alpha.imag, 2);
    const prob1 = Math.pow(newState.beta.real, 2) + Math.pow(newState.beta.imag, 2);
    
    // Update history
    setQuantumHistory(prev => [...prev, {
      time: prev.length,
      prob0: prob0 || 0,
      prob1: prob1 || 0,
      operation: gateName
    }]);
  };

  // Parameterized Rotation Gates
  const applyRotationGate = (axis, angle) => {
    // Convert angle from degrees to radians
    const theta = angle * (Math.PI / 180);
    
    // Store previous state for animation
    setPreviousQuantumState({...quantumState});
    
    // Get current state
    const alpha = { ...quantumState.alpha };
    const beta = { ...quantumState.beta };
    
    let newState;
    
    switch(axis) {
      case 'rx':
        // Rx(θ) = [cos(θ/2), -i*sin(θ/2); -i*sin(θ/2), cos(θ/2)]
        const cosHalfThetaX = Math.cos(theta/2);
        const sinHalfThetaX = Math.sin(theta/2);
        
        newState = {
          alpha: {
            real: cosHalfThetaX * alpha.real + sinHalfThetaX * beta.imag,
            imag: cosHalfThetaX * alpha.imag - sinHalfThetaX * beta.real
          },
          beta: {
            real: cosHalfThetaX * beta.real + sinHalfThetaX * alpha.imag,
            imag: cosHalfThetaX * beta.imag - sinHalfThetaX * alpha.real
          }
        };
        break;
        
      case 'ry':
        // Ry(θ) = [cos(θ/2), -sin(θ/2); sin(θ/2), cos(θ/2)]
        const cosHalfThetaY = Math.cos(theta/2);
        const sinHalfThetaY = Math.sin(theta/2);
        
        newState = {
          alpha: {
            real: cosHalfThetaY * alpha.real - sinHalfThetaY * beta.real,
            imag: cosHalfThetaY * alpha.imag - sinHalfThetaY * beta.imag
          },
          beta: {
            real: sinHalfThetaY * alpha.real + cosHalfThetaY * beta.real,
            imag: sinHalfThetaY * alpha.imag + cosHalfThetaY * beta.imag
          }
        };
        break;
        
      case 'rz':
        // Rz(φ) = [e^(-iφ/2), 0; 0, e^(iφ/2)]
        const cosHalfPhiZ = Math.cos(theta/2);
        const sinHalfPhiZ = Math.sin(theta/2);
        
        newState = {
          alpha: {
            real: cosHalfPhiZ * alpha.real + sinHalfPhiZ * alpha.imag,
            imag: cosHalfPhiZ * alpha.imag - sinHalfPhiZ * alpha.real
          },
          beta: {
            real: cosHalfPhiZ * beta.real - sinHalfPhiZ * beta.imag,
            imag: cosHalfPhiZ * beta.imag + sinHalfPhiZ * beta.real
          }
        };
        break;
        
      default:
        newState = { ...quantumState };
    }
    
    // Normalize the state for safety
    newState = normalizeState(newState);
    
    // Update state
    setQuantumState(newState);
    
    // Calculate probabilities for history
    const prob0 = Math.pow(newState.alpha.real, 2) + Math.pow(newState.alpha.imag, 2);
    const prob1 = Math.pow(newState.beta.real, 2) + Math.pow(newState.beta.imag, 2);
    
    // Update history
    setQuantumHistory(prev => [...prev, {
      time: prev.length,
      prob0: prob0 || 0,
      prob1: prob1 || 0,
      operation: `${axis}(${angle.toFixed(0)}°)`
    }]);
  };

  // Simplified Ry gate for directly setting probabilities
  const applyProbabilityGate = (prob0Percent) => {
    // Convert from percentage (0-100) to probability (0-1)
    const prob0 = prob0Percent / 100;
    
    // Calculate θ from the probability
    // For |0⟩ probability = cos²(θ/2), we need to solve for θ
    const halfTheta = Math.acos(Math.sqrt(prob0));
    const theta = 2 * halfTheta;
    
    // Store previous state for animation
    setPreviousQuantumState({...quantumState});
    
    // Create new state with desired probabilities
    const newState = normalizeState({
      alpha: { real: Math.cos(halfTheta), imag: 0 },
      beta: { real: Math.sin(halfTheta), imag: 0 }
    });
    
    // Update state
    setQuantumState(newState);
    
    // Update history
    setQuantumHistory(prev => [...prev, {
      time: prev.length,
      prob0: prob0,
      prob1: 1 - prob0,
      operation: `Prob(|0⟩=${prob0Percent}%)`
    }]);
    
    // Update Ry angle slider to match
    setRyAngle(theta * 180 / Math.PI);
  };

  // Measure qubit with simplified implementation
  const measureQubit = () => {
    setPreviousQuantumState({...quantumState});
    
    // Calculate |0⟩ probability
    const prob0 = Math.pow(quantumState.alpha.real, 2) + Math.pow(quantumState.alpha.imag, 2);
    
    // Random measurement outcome
    const randomValue = Math.random();
    let newState;
    
    if (randomValue < prob0) {
      // Collapse to |0⟩
      newState = {
        alpha: { real: 1, imag: 0 },
        beta: { real: 0, imag: 0 }
      };
    } else {
      // Collapse to |1⟩
      newState = {
        alpha: { real: 0, imag: 0 },
        beta: { real: 1, imag: 0 }
      };
    }
    
    // Update state
    setQuantumState(newState);
    
    // Update history
    setQuantumHistory(prev => [...prev, {
      time: prev.length,
      prob0: newState.alpha.real === 1 ? 1 : 0,
      prob1: newState.beta.real === 1 ? 1 : 0,
      operation: 'Measure'
    }]);
  };

  return (
    <div className="max-w-full mx-auto">
      <h1 className="text-3xl font-bold text-center mb-8">
        Classical vs Quantum Bits: Single Bit Comparison
      </h1>

      {/* Toggle between Classical and Quantum visualization */}
      <div className="flex border-b border-gray-200 mb-4 bg-white rounded-t-lg shadow-sm px-4">
        <button
          onClick={() => setActiveVisualization('classical')}
          className={`px-4 py-3 ${activeVisualization === 'classical' 
            ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
            : 'text-gray-500 hover:text-gray-700'}`}
        >
          Classical Bit
        </button>
        <button
          onClick={() => setActiveVisualization('quantum')}
          className={`px-4 py-3 ${activeVisualization === 'quantum' 
            ? 'border-b-2 border-blue-500 text-blue-600 font-medium' 
            : 'text-gray-500 hover:text-gray-700'}`}
        >
          Quantum Bit (Qubit)
        </button>
      </div>

      {/* Classical Bit Section */}
      {activeVisualization === 'classical' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left column - Controls */}
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Classical Bit</h2>
              <div className="text-center mb-6">
                <div 
                  className={`w-24 h-24 mx-auto flex items-center justify-center text-4xl font-mono rounded-lg cursor-pointer hover:bg-blue-100 transition-colors ${
                    classicalBit === 1 ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'
                  }`}
                  onClick={() => {
                    const newBit = classicalBit === 0 ? 1 : 0;
                    setClassicalBit(newBit);
                    setClassicalHistory(prev => [...prev, {
                      time: prev.length,
                      value: newBit,
                      operation: 'Toggle'
                    }]);
                  }}
                >
                  {classicalBit}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  A classical bit can only be in state 0 or 1
                </p>
              </div>

              {/* Second Bit for AND/OR gates */}
              <div className="text-center mb-6 mt-4">
                <h4 className="text-sm font-medium mb-2">Second Bit (for AND/OR)</h4>
                <div 
                  className={`w-24 h-24 mx-auto flex items-center justify-center text-4xl font-mono rounded-lg cursor-pointer hover:bg-blue-100 transition-colors ${
                    classicalBit2 === 1 ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'
                  }`}
                  onClick={() => {
                    const newBit2 = classicalBit2 === 0 ? 1 : 0;
                    setClassicalBit2(newBit2);
                  }}
                >
                  {classicalBit2}
                </div>
              </div>

              <div className="space-y-4">
                {Object.entries(classicalGates).map(([name, gate]) => (
                  <div key={name} className="border rounded p-4">
                    <h4 className="font-medium">{gate.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{gate.description}</p>
                    <button
                      onClick={() => applyClassicalGate(name)}
                      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
                    >
                      Apply {name}
                    </button>
                    <div className="mt-2 text-sm">
                      <table className="w-full">
                      <thead>
                          <tr>
                            <th className="px-2 py-1">Input</th>
                            <th className="px-2 py-1">Output</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gate.truthTable.map((row, i) => (
                            <tr key={i}>
                              <td className="px-2 py-1 text-center">{row.input}</td>
                              <td className="px-2 py-1 text-center">{row.output}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={resetClassicalBit}
                className="mt-4 w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
              >
                Reset Classical Bit
              </button>
            </div>
          </div>

          {/* Right column - Visualization */}
          <div className="md:col-span-2 space-y-6">
            {/* Classical Bit Evolution Graph */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-medium mb-4">Classical Bit Evolution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={classicalHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      label={{ value: 'Operations', position: 'bottom' }}
                    />
                    <YAxis 
                      domain={[0, 1]} 
                      label={{ value: 'Bit Value', angle: -90, position: 'left' }}
                    />
                    <Tooltip
                      content={({ payload, label }) => {
                        if (payload && payload.length) {
                          return (
                            <div className="bg-white p-2 border rounded shadow">
                              <p>Operation: {payload[0].payload.operation}</p>
                              <p>Value: {payload[0].value}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line 
                      type="stepAfter" 
                      dataKey="value" 
                      stroke="#3b82f6" 
                      name="Bit Value"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quantum Bit Section */}
      {activeVisualization === 'quantum' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left column - Standard Gates and Controls */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="font-medium mb-4">Standard Quantum Gates</h3>
              <div className="space-y-3">
                {Object.entries(quantumGates).map(([name, gate]) => (
                  <div key={name} className="border rounded p-3">
                    <h4 className="font-medium">{gate.name}</h4>
                    <p className="text-xs text-gray-600 mb-2">{gate.description}</p>
                    <p className="text-xs text-gray-600 mb-2">{gate.effect}</p>
                    <button
                      onClick={() => applyQuantumGate(name)}
                      className="bg-purple-500 text-white px-3 py-2 rounded hover:bg-purple-600 transition-colors w-full"
                    >
                      Apply {gate.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="font-medium mb-4">Measurement</h3>
              <p className="text-xs text-gray-600 mb-4">
                Collapses the qubit's state to either |0⟩ or |1⟩ according to their probabilities
              </p>
              <button
                onClick={measureQubit}
                className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition-colors w-full"
              >
                Measure Qubit
              </button>
              
              <div className="mt-4 border-t pt-4">
                <button
                  onClick={resetQuantumBit}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors w-full"
                >
                  Reset Quantum Bit
                </button>
              </div>
            </div>
          </div>

          {/* Right column - Visualization */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Quantum Bit (Qubit)</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {/* Bloch sphere visualization - wider (2/3) */}
                <div className="bg-gray-50 rounded-lg border p-1 md:col-span-2 relative">
                  <div style={{position: 'relative', width: '100%', height: '100%'}}>
                    <Bloch3D state={quantumState} previousState={previousQuantumState} />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    3D Bloch Sphere - Drag to rotate, scroll to zoom
                  </p>
                </div>
                
                {/* Current state information - narrower (1/3) */}
                <div className="bg-gray-50 rounded-lg border p-3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-medium mb-1">Current State:</h3>
                    <div className="font-mono text-xs bg-white p-2 rounded-lg mb-2">
                      |ψ⟩ = {formatComplex(quantumState.alpha)}|0⟩ + 
                      ({formatComplex(quantumState.beta)})|1⟩
                    </div>
                    <div className="flex justify-between mt-1 gap-2 text-xs">
                      <div className="bg-blue-50 px-2 py-1 rounded-lg">
                        |0⟩: {calculateProb(quantumState.alpha).toFixed(1)}%
                      </div>
                      <div className="bg-purple-50 px-2 py-1 rounded-lg">
                        |1⟩: {calculateProb(quantumState.beta).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  
                  {/* Direct Probability Control */}
                  <div className="mt-3 border-t pt-3">
                    <h4 className="text-xs font-medium mb-1">Probability Control</h4>
                    <div className="mt-1">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs">
                          |0⟩: {calculateProb(quantumState.alpha).toFixed(1)}%
                        </label>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={calculateProb(quantumState.alpha)}
                        onChange={e => applyProbabilityGate(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* State Evolution Graph */}
              <div className="h-64 bg-gray-50 rounded-lg border">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={quantumHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      label={{ value: 'Operations', position: 'bottom', fontSize: 10 }}
                    />
                    <YAxis 
                      domain={[0, 1]} 
                      label={{ value: 'Probability', angle: -90, position: 'left', fontSize: 10 }}
                    />
                    <Tooltip
                      content={({ payload, label }) => {
                        if (payload && payload.length) {
                          return (
                            <div className="bg-white p-2 border rounded shadow">
                              <p>Operation: {payload[0]?.payload.operation}</p>
                              <p>|0⟩ Probability: {payload[0]?.payload.prob0.toFixed(3)}</p>
                              <p>|1⟩ Probability: {payload[0]?.payload.prob1.toFixed(3)}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="prob0" 
                      stroke="#3b82f6" 
                      name="|0⟩ probability"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="prob1" 
                      stroke="#8b5cf6" 
                      name="|1⟩ probability"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Parameterized Rotation Gates */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="font-medium mb-4">Parameterized Rotation Gates</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                               
                {/* Ry Gate */}
                <div className="border rounded p-4">
                  <h4 className="font-medium">{rotationGates.ry.name}</h4>
                  <p className="text-xs text-gray-600 mb-2">{rotationGates.ry.description}</p>
                  
                  <AngleSlider 
                    value={ryAngle} 
                    onChange={setRyAngle} 
                    label="Y Rotation Angle"
                  />
                  
                  <button
                    onClick={() => applyRotationGate('ry', ryAngle)}
                    className="mt-3 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors w-full"
                  >
                    Apply Ry({ryAngle.toFixed(0)}°)
                  </button>
                </div>
                
                {/* Rz Gate */}
                <div className="border rounded p-4">
                  <h4 className="font-medium">{rotationGates.rz.name}</h4>
                  <p className="text-xs text-gray-600 mb-2">{rotationGates.rz.description}</p>
                  
                  <AngleSlider 
                    value={rzAngle} 
                    onChange={setRzAngle} 
                    label="Z Rotation Angle"
                  />
                  
                  <button
                    onClick={() => applyRotationGate('rz', rzAngle)}
                    className="mt-3 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors w-full"
                  >
                    Apply Rz({rzAngle.toFixed(0)}°)
                  </button>
                  
                </div>
                {/* Rx Gate */}
                <div className="border rounded p-4">
                  <h4 className="font-medium">{rotationGates.rx.name}</h4>
                  <p className="text-xs text-gray-600 mb-2">{rotationGates.rx.description}</p>
                  
                  <AngleSlider 
                    value={rxAngle} 
                    onChange={setRxAngle} 
                    label="X Rotation Angle"
                  />
                  
                  <button
                    onClick={() => applyRotationGate('rx', rxAngle)}
                    className="mt-3 bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600 transition-colors w-full"
                  >
                    Apply Rx({rxAngle.toFixed(0)}°)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Educational Section */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Key Differences</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium mb-2">Classical Bits:</h3>
            <ul className="list-disc list-inside space-y-2 text-sm">
              <li>Can only be in state 0 or 1</li>
              <li>Deterministic operations</li>
              <li>No superposition possible</li>
              <li>Can be copied perfectly</li>
              <li>Boolean logic operations (AND, OR, NOT)</li>
              <li>Direct measurement possible</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Quantum Bits:</h3>
            <ul className="list-disc list-inside space-y-2 text-sm">
              <li>Can be in superposition of 0 and 1</li>
              <li>Probabilistic measurements</li>
              <li>Supports quantum phenomena (superposition, entanglement)</li>
              <li>Cannot be perfectly copied (no-cloning theorem)</li>
              <li>Quantum gates (Hadamard, Pauli-X, Pauli-Z)</li>
              <li>Measurement affects the state</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bloch Sphere Educational Section */}
      <div className="mt-8 bg-blue-50 p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Understanding the Bloch Sphere</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">The Bloch Sphere:</h3>
            <p className="text-sm">
              The Bloch sphere is a geometric representation of the pure state space of a two-level quantum system (qubit). 
              Every point on the sphere represents a different pure quantum state.
            </p>
            <ul className="list-disc list-inside text-sm mt-2">
              <li>The north pole (positive z-axis) represents the |0⟩ state</li>
              <li>The south pole (negative z-axis) represents the |1⟩ state</li>
              <li>States on the equator represent equal superpositions of |0⟩ and |1⟩ with different phases</li>
              <li>The x, y, and z coordinates correspond to the expectation values of the Pauli operators σₓ, σᵧ, and σₖ</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Quantum Gates as Rotations:</h3>
            <p className="text-sm">
              Quantum gates can be visualized as rotations of the Bloch sphere:
            </p>
            <ul className="list-disc list-inside text-sm mt-2">
              <li>Pauli-X: 180° rotation around the x-axis</li>
              <li>Pauli-Y: 180° rotation around the y-axis</li>
              <li>Pauli-Z: 180° rotation around the z-axis</li>
              <li>Hadamard: 180° rotation around the axis in the x+z direction</li>
              <li>S Gate: 90° rotation around the z-axis</li>
              <li>Rx(θ): Rotation by θ around the x-axis</li>
              <li>Ry(θ): Rotation by θ around the y-axis</li>
              <li>Rz(φ): Rotation by φ around the z-axis</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Mathematical Representation:</h3>
            <p className="text-sm">
              Any pure qubit state can be written as:
            </p>
            <p className="font-mono text-sm mt-2 p-2 bg-white rounded">
              |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ) sin(θ/2)|1⟩
            </p>
            <p className="text-sm mt-2">
              Where:
              <ul className="list-disc list-inside text-sm mt-1">
                <li>θ determines the probability distribution between |0⟩ and |1⟩</li>
                <li>Probability of |0⟩ = cos²(θ/2)</li>
                <li>Probability of |1⟩ = sin²(θ/2)</li>
                <li>φ represents the phase difference between the components</li>
              </ul>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 text-sm text-gray-500 text-center">
        This is an educational simulation demonstrating the fundamental differences 
        between classical and quantum bits. Real quantum systems are subject to 
        decoherence and other physical limitations. The visualization helps understand
        the basic principles of quantum computing.
      </div>
    </div>
  );
};

export default QuantumClassicalComparisonOneQubit;