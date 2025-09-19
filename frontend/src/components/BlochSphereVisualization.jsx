import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Bloch3D from './Bloch3D';

/**
 * Calculate detailed quantum state properties
 * @param {Object} state - Quantum state with alpha and beta complex components
 * @returns {Object} - Detailed state properties including phase, magnitude, and amplitude
 */
const calculateQuantumProperties = (state) => {
  if (!state || !state.alpha || !state.beta) {
    return {
      prob0: 1,
      prob1: 0,
      phaseAlpha: 0,
      phaseBeta: 0,
      magAlpha: 1,
      magBeta: 0,
      relativePhase: 0
    };
  }
  
  // Extract alpha and beta
  const alpha = state.alpha;
  const beta = state.beta;
  
  // Calculate magnitudes (amplitudes)
  const magAlpha = Math.sqrt(Math.pow(alpha.real, 2) + Math.pow(alpha.imag, 2));
  const magBeta = Math.sqrt(Math.pow(beta.real, 2) + Math.pow(beta.imag, 2));
  
  // Calculate probabilities
  const prob0 = magAlpha * magAlpha;
  const prob1 = magBeta * magBeta;
  
  // Calculate phases in degrees
  const phaseAlpha = Math.atan2(alpha.imag, alpha.real) * (180 / Math.PI);
  const phaseBeta = Math.atan2(beta.imag, beta.real) * (180 / Math.PI);
  
  // Calculate relative phase
  let relativePhase = phaseBeta - phaseAlpha;
  if (relativePhase > 180) relativePhase -= 360;
  if (relativePhase < -180) relativePhase += 360;
  
  return {
    prob0,
    prob1,
    phaseAlpha,
    phaseBeta,
    magAlpha,
    magBeta,
    relativePhase
  };
};

// Component to display phase information
const PhaseInfoDisplay = ({ state }) => {
  const {
    phaseAlpha,
    phaseBeta,
    magAlpha,
    magBeta,
    relativePhase
  } = calculateQuantumProperties(state);
  
  return (
    <div className="bg-white p-3 rounded-lg border mt-4 text-sm">
      <h3 className="font-medium text-gray-800 mb-2">Quantum Phase & Amplitude</h3>
      
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="flex justify-between">
          <span className="text-blue-600">|0⟩ Phase:</span>
          <span>{phaseAlpha.toFixed(1)}°</span>
        </div>
        <div className="flex justify-between">
          <span className="text-purple-600">|1⟩ Phase:</span>
          <span>{phaseBeta.toFixed(1)}°</span>
        </div>
        <div className="flex justify-between">
          <span className="text-blue-600">|0⟩ Amplitude:</span>
          <span>{magAlpha.toFixed(3)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-purple-600">|1⟩ Amplitude:</span>
          <span>{magBeta.toFixed(3)}</span>
        </div>
        <div className="col-span-2 flex justify-between border-t pt-1 mt-1">
          <span className="text-indigo-600 font-medium">Relative Phase:</span>
          <span>{relativePhase.toFixed(1)}°</span>
        </div>
      </div>
      
      {/* Phase Wheel Visualization */}
      <div className="mt-3 relative">
        <h4 className="text-xs font-medium text-gray-700 mb-2">Phase Wheel</h4>
        <div className="w-full h-24 bg-gray-50 rounded-lg border p-2 flex justify-center items-center">
          <svg width="80" height="80" viewBox="0 0 100 100">
            {/* Circle background */}
            <circle cx="50" cy="50" r="45" fill="white" stroke="#e5e7eb" strokeWidth="2" />
            
            {/* Phase markers */}
            <line x1="50" y1="5" x2="50" y2="15" stroke="#6b7280" strokeWidth="1" />
            <text x="50" y="25" textAnchor="middle" fill="#6b7280" fontSize="8">0°</text>
            
            <line x1="95" y1="50" x2="85" y2="50" stroke="#6b7280" strokeWidth="1" />
            <text x="75" y="53" textAnchor="middle" fill="#6b7280" fontSize="8">90°</text>
            
            <line x1="50" y1="95" x2="50" y2="85" stroke="#6b7280" strokeWidth="1" />
            <text x="50" y="80" textAnchor="middle" fill="#6b7280" fontSize="8">180°</text>
            
            <line x1="5" y1="50" x2="15" y2="50" stroke="#6b7280" strokeWidth="1" />
            <text x="25" y="53" textAnchor="middle" fill="#6b7280" fontSize="8">270°</text>
            
            {/* Alpha phase indicator (blue) */}
            <line 
              x1="50" 
              y1="50" 
              x2={50 + 40 * Math.cos(phaseAlpha * Math.PI / 180)} 
              y2={50 - 40 * Math.sin(phaseAlpha * Math.PI / 180)} 
              stroke="#3b82f6" 
              strokeWidth="2" 
            />
            <circle 
              cx={50 + 40 * Math.cos(phaseAlpha * Math.PI / 180)} 
              cy={50 - 40 * Math.sin(phaseAlpha * Math.PI / 180)} 
              r="3" 
              fill="#3b82f6" 
            />
            
            {/* Beta phase indicator (purple) */}
            <line 
              x1="50" 
              y1="50" 
              x2={50 + 40 * Math.cos(phaseBeta * Math.PI / 180)} 
              y2={50 - 40 * Math.sin(phaseBeta * Math.PI / 180)} 
              stroke="#8b5cf6" 
              strokeWidth="2" 
            />
            <circle 
              cx={50 + 40 * Math.cos(phaseBeta * Math.PI / 180)} 
              cy={50 - 40 * Math.sin(phaseBeta * Math.PI / 180)} 
              r="3" 
              fill="#8b5cf6" 
            />
            
            {/* Relative phase arc */}
            <path 
              d={`M 50 50 L ${50 + 20 * Math.cos(phaseAlpha * Math.PI / 180)} ${50 - 20 * Math.sin(phaseAlpha * Math.PI / 180)} 
                A 20 20 0 ${Math.abs(relativePhase) > 180 ? 1 : 0} ${relativePhase > 0 ? 1 : 0}
                ${50 + 20 * Math.cos(phaseBeta * Math.PI / 180)} ${50 - 20 * Math.sin(phaseBeta * Math.PI / 180)}`}
              fill="none"
              stroke="#6366f1"
              strokeWidth="1.5"
              strokeDasharray="2,2"
            />
            
            {/* Center dot */}
            <circle cx="50" cy="50" r="2" fill="#4b5563" />
          </svg>
          
          <div className="ml-4 text-xs">
            <div><span className="inline-block w-3 h-3 bg-blue-500 mr-1"></span> |0⟩ Phase</div>
            <div><span className="inline-block w-3 h-3 bg-purple-500 mr-1"></span> |1⟩ Phase</div>
            <div><span className="inline-block w-3 h-3 bg-indigo-500 mr-1"></span> Δφ = {relativePhase.toFixed(0)}°</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BlochSphereVisualization = () => {
  // Quantum state with proper initialization
  const [quantumState, setQuantumState] = useState({
    alpha: 1,
    beta: { real: 0, imag: 0 }
  });
  
  const [previousState, setPreviousState] = useState(null);
  
  // Add state history tracking
  const [stateHistory, setStateHistory] = useState([
    { 
      time: 0, 
      prob0: 1, 
      prob1: 0, 
      operation: 'Initial',
      state: {
        alpha: 1,
        beta: { real: 0, imag: 0 }
      }
    }
  ]);
  
  // Helper function to calculate probabilities
  const calculateProbabilities = (state) => {
    // Handle alpha as number or complex
    const alpha = typeof state.alpha === 'number' ? 
      { real: state.alpha, imag: 0 } : state.alpha;
    
    const prob0 = Math.pow(alpha.real, 2) + Math.pow(alpha.imag, 2);
    const prob1 = Math.pow(state.beta.real, 2) + Math.pow(state.beta.imag, 2);
    
    return { prob0, prob1 };
  };
  
  // Helper function to apply gates with smooth transitions and update history
  const applyGate = (newState, operationName) => {
    // Store previous state for animation
    setPreviousState({...quantumState});
    
    // Update current state
    setQuantumState(newState);
    
    // Calculate probabilities
    const { prob0, prob1 } = calculateProbabilities(newState);
    
    // Add to history
    setStateHistory(prev => [...prev, {
      time: prev.length,
      prob0,
      prob1,
      operation: operationName,
      state: newState
    }]);
  };
  
  // Gate operations
  const applyHadamard = () => {
    // Convert current state to ensure we handle complex numbers properly
    const currentAlpha = typeof quantumState.alpha === 'number' ? 
      { real: quantumState.alpha, imag: 0 } : quantumState.alpha;
    
    // Matrix multiplication by 1/√2 * [1 1; 1 -1]
    const factor = 1 / Math.sqrt(2);
    
    const newAlphaReal = factor * (currentAlpha.real + quantumState.beta.real);
    const newAlphaImag = factor * (currentAlpha.imag + quantumState.beta.imag);
    
    const newBetaReal = factor * (currentAlpha.real - quantumState.beta.real);
    const newBetaImag = factor * (currentAlpha.imag - quantumState.beta.imag);
    
    const newState = {
      alpha: { real: newAlphaReal, imag: newAlphaImag },
      beta: { real: newBetaReal, imag: newBetaImag }
    };
    
    applyGate(newState, 'Hadamard');
  };
  
  const applyPauliX = () => {
    // Convert current state to ensure we handle complex numbers properly
    const currentAlpha = typeof quantumState.alpha === 'number' ? 
      { real: quantumState.alpha, imag: 0 } : quantumState.alpha;
    
    // Matrix multiplication by [0 1; 1 0]
    const newState = {
      alpha: { real: quantumState.beta.real, imag: quantumState.beta.imag },
      beta: { real: currentAlpha.real, imag: currentAlpha.imag }
    };
    
    applyGate(newState, 'Pauli-X');
  };
  
  const applyPauliY = () => {
    // Convert current state to ensure we handle complex numbers properly
    const currentAlpha = typeof quantumState.alpha === 'number' ? 
      { real: quantumState.alpha, imag: 0 } : quantumState.alpha;
    
    // Matrix multiplication by [0 -i; i 0]
    const newState = {
      alpha: { real: -quantumState.beta.imag, imag: -quantumState.beta.real },
      beta: { real: currentAlpha.imag, imag: currentAlpha.real }
    };
    
    applyGate(newState, 'Pauli-Y');
  };
  
  const applyPauliZ = () => {
    // Convert current state to ensure we handle complex numbers properly
    const currentAlpha = typeof quantumState.alpha === 'number' ? 
      { real: quantumState.alpha, imag: 0 } : quantumState.alpha;
    
    // Matrix multiplication by [1 0; 0 -1]
    const newState = {
      alpha: { real: currentAlpha.real, imag: currentAlpha.imag },
      beta: { real: -quantumState.beta.real, imag: -quantumState.beta.imag }
    };
    
    applyGate(newState, 'Pauli-Z');
  };
  
  const applySGate = () => {
    // Convert current state to ensure we handle complex numbers properly
    const currentAlpha = typeof quantumState.alpha === 'number' ? 
      { real: quantumState.alpha, imag: 0 } : quantumState.alpha;
    
    // Matrix multiplication by [1 0; 0 i]
    const newState = {
      alpha: { real: currentAlpha.real, imag: currentAlpha.imag },
      beta: { real: -quantumState.beta.imag, imag: quantumState.beta.real }
    };
    
    applyGate(newState, 'S Gate');
  };
  
  const reset = () => {
    // Reset to |0⟩ state
    const newState = {
      alpha: 1,
      beta: { real: 0, imag: 0 }
    };
    
    setPreviousState(quantumState);
    setQuantumState(newState);
    
    // Reset history
    setStateHistory([{
      time: 0,
      prob0: 1,
      prob1: 0,
      operation: 'Reset',
      state: newState
    }]);
  };
  
  const measureQubit = () => {
    // Calculate probability for |0⟩
    const { prob0, prob1 } = calculateProbabilities(quantumState);
      
    // Random outcome based on probability
    const randomValue = Math.random();
    let result;
    
    if (randomValue < prob0) {
      // Collapse to |0⟩
      result = {
        alpha: 1,
        beta: { real: 0, imag: 0 }
      };
    } else {
      // Collapse to |1⟩
      result = {
        alpha: 0,
        beta: { real: 1, imag: 0 }
      };
    }
    
    applyGate(result, 'Measure');
  };
  
  // Format complex number display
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
  
  // Calculate current probabilities
  const { prob0, prob1 } = calculateProbabilities(quantumState);
  
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-center mb-6">Bloch Sphere Visualization</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left column - Bloch sphere and controls */}
        <div>
          <div className="mb-6">
            <h2 className="text-lg font-medium mb-2">Current Quantum State:</h2>
            <div className="p-3 bg-gray-50 rounded-lg font-mono text-sm">
              |ψ⟩ = {typeof quantumState.alpha === 'number' 
                  ? quantumState.alpha.toFixed(3) 
                  : formatComplex(quantumState.alpha)}|0⟩ + 
              ({formatComplex(quantumState.beta)})|1⟩
            </div>
            
            <div className="flex justify-between text-sm mt-2">
              <div className="bg-blue-50 px-3 py-1 rounded-lg">
                |0⟩: {(prob0 * 100).toFixed(1)}%
              </div>
              <div className="bg-purple-50 px-3 py-1 rounded-lg">
                |1⟩: {(prob1 * 100).toFixed(1)}%
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg border mb-6">
            <Bloch3D state={quantumState} previousState={previousState} />
            <p className="text-xs text-gray-500 mt-2 text-center">
              3D Bloch Sphere - Drag to rotate, scroll to zoom
            </p>
          </div>
          
          {/* Phase Information Display */}
          <PhaseInfoDisplay state={quantumState} />
          
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            <button 
              onClick={applyHadamard}
              className="bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 transition-colors"
            >
              Apply Hadamard
            </button>
            <button 
              onClick={applyPauliX}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
            >
              Apply Pauli-X
            </button>
            <button 
              onClick={applyPauliY}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
            >
              Apply Pauli-Y
            </button>
            <button 
              onClick={applyPauliZ}
              className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition-colors"
            >
              Apply Pauli-Z
            </button>
            <button 
              onClick={applySGate}
              className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600 transition-colors"
            >
              Apply S-Gate
            </button>
            <button 
              onClick={measureQubit}
              className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition-colors"
            >
              Measure
            </button>
            <button 
              onClick={reset}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
        
        {/* Right column - Evolution graph and information */}
        <div>
          <h2 className="text-lg font-medium mb-4">Quantum State Evolution</h2>
          <div className="bg-white border rounded-lg p-4 mb-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stateHistory}>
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
          
          <h2 className="text-lg font-medium mb-2">Operation History</h2>
          <div className="border rounded-lg max-h-60 overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Step</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Operation</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">|0⟩ Prob</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">|1⟩ Prob</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stateHistory.map((entry, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-3 py-2 whitespace-nowrap text-sm">{entry.time}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm">{entry.operation}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-right">{(entry.prob0 * 100).toFixed(1)}%</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-right">{(entry.prob1 * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h2 className="text-lg font-medium mb-2">Quantum Gates Reference</h2>
            <div className="text-sm space-y-2">
              <div>
                <span className="font-bold">Hadamard (H):</span> Rotates from Z-axis to X-axis, creating equal superposition
              </div>
              <div>
                <span className="font-bold">Pauli-X:</span> 180° rotation around X-axis (like classical NOT)
              </div>
              <div>
                <span className="font-bold">Pauli-Y:</span> 180° rotation around Y-axis
              </div>
              <div>
                <span className="font-bold">Pauli-Z:</span> 180° rotation around Z-axis (phase flip)
              </div>
              <div>
                <span className="font-bold">S-Gate:</span> 90° rotation around Z-axis (quarter phase shift)
              </div>
              <div>
                <span className="font-bold">Measurement:</span> Projects state to |0⟩ or |1⟩ based on probability
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlochSphereVisualization;