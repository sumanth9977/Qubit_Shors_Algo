import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Info, Play, Pause, StepForward, StepBack, RefreshCw, ChevronRight, ChevronLeft } from 'lucide-react';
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

// Detailed step explanations
const stepExplanations = {
  'deviceFabrication': {
    title: 'Device Fabrication',
    content: 'Building a superconducting circuit with a Josephson junction shunted by a large capacitor. This forms the physical foundation for the transmon qubit.'
  },
  'cooling': {
    title: 'Cooling and Initialization',
    content: 'The device is cooled to millikelvin temperatures in a dilution refrigerator to maintain superconductivity and minimize thermal excitations that could disrupt quantum states.'
  },
  'hamiltonianFormation': {
    title: 'Hamiltonian Formation',
    content: 'The transmon is described by a quantum Hamiltonian with charging energy (EC) and Josephson energy (EJ) terms. Operating in the EJ >> EC regime makes the qubit less sensitive to charge noise.'
  },
  'energySpectrum': {
    title: 'Energy Spectrum Analysis',
    content: 'The transmon\'s energy levels are anharmonic (unequally spaced), allowing us to selectively address the |0⟩ to |1⟩ transition for qubit operations while avoiding higher energy levels.'
  },
  'qubitInitialization': {
    title: 'Qubit Initialization',
    content: 'The qubit is prepared in its ground state |0⟩ by allowing it to naturally relax to its lowest energy state at millikelvin temperatures.'
  },
  'controlPulses': {
    title: 'Control Pulse Generation',
    content: 'Microwave pulses precisely tuned to the qubit frequency are generated to manipulate the qubit state, allowing rotations on the Bloch sphere.'
  },
  'singleQubitGates': {
    title: 'Single-Qubit Gate Operations',
    content: 'Applying microwave pulses at the qubit frequency with specific phase, amplitude, and duration implements single-qubit gates like X, Y, Z, and Hadamard gates.'
  },
  'decoherence': {
    title: 'Decoherence Analysis',
    content: 'Over time, interactions with the environment cause the qubit to lose its quantum coherence through relaxation (T1) and dephasing (T2) processes.'
  },
  'measurement': {
    title: 'Qubit Measurement',
    content: 'The qubit state is read out by coupling it to a microwave resonator and measuring the phase shift of a probe signal, which depends on whether the qubit is in state |0⟩ or |1⟩.'
  }
};

// Define utility functions
const complexMul = (a, b) => ({
  real: a.real * b.real - a.imag * b.imag,
  imag: a.real * b.imag + a.imag * b.real
});

const complexAdd = (a, b) => ({
  real: a.real + b.real,
  imag: a.imag + b.imag
});

const calculateProbabilities = (state) => {
  const { alpha, beta } = state;
  const prob0 = alpha.real * alpha.real + alpha.imag * alpha.imag;
  const prob1 = beta.real * beta.real + beta.imag * beta.imag;
  return { prob0, prob1 };
};

// Function to apply quantum gate
const applyQuantumGate = (gate, state, gateDefinitions) => {
  const { alpha, beta } = state;
  const matrix = gateDefinitions[gate].matrix;
  
  // Handle both simple real numbers and complex objects in the matrix
  const m00 = typeof matrix[0][0] === 'number' ? { real: matrix[0][0], imag: 0 } : matrix[0][0];
  const m01 = typeof matrix[0][1] === 'number' ? { real: matrix[0][1], imag: 0 } : matrix[0][1];
  const m10 = typeof matrix[1][0] === 'number' ? { real: matrix[1][0], imag: 0 } : matrix[1][0];
  const m11 = typeof matrix[1][1] === 'number' ? { real: matrix[1][1], imag: 0 } : matrix[1][1];
  
  const newAlpha = complexAdd(complexMul(m00, alpha), complexMul(m01, beta));
  const newBeta = complexAdd(complexMul(m10, alpha), complexMul(m11, beta));
  
  const normalizationFactor = Math.sqrt(
    newAlpha.real * newAlpha.real + newAlpha.imag * newAlpha.imag +
    newBeta.real * newBeta.real + newBeta.imag * newBeta.imag
  );
  
  return {
    alpha: {
      real: newAlpha.real / normalizationFactor,
      imag: newAlpha.imag / normalizationFactor
    },
    beta: {
      real: newBeta.real / normalizationFactor,
      imag: newBeta.imag / normalizationFactor
    }
  };
};

// Main Component
const TransmonQuantumSimulation = () => {
  // Constants for visualization
  const CHIP_WIDTH = 300;
  const CHIP_HEIGHT = 120;
  const CHIP_X = 50;
  const CHIP_Y = 80;

  // Quantum Gates
  const quantumGates = useMemo(() => ({
    hadamard: {
      name: 'Hadamard',
      matrix: [
        [{ real: 1/Math.sqrt(2), imag: 0 }, { real: 1/Math.sqrt(2), imag: 0 }],
        [{ real: 1/Math.sqrt(2), imag: 0 }, { real: -1/Math.sqrt(2), imag: 0 }]
      ]
    },
    pauliX: {
      name: 'Pauli X',
      matrix: [
        [{ real: 0, imag: 0 }, { real: 1, imag: 0 }],
        [{ real: 1, imag: 0 }, { real: 0, imag: 0 }]
      ]
    },
    pauliY: {
      name: 'Pauli Y',
      matrix: [
        [{ real: 0, imag: 0 }, { real: 0, imag: -1 }],
        [{ real: 0, imag: 1 }, { real: 0, imag: 0 }]
      ]
    },
    pauliZ: {
      name: 'Pauli Z',
      matrix: [
        [{ real: 1, imag: 0 }, { real: 0, imag: 0 }],
        [{ real: 0, imag: 0 }, { real: -1, imag: 0 }]
      ]
    }
  }), []);

  // Algorithm steps in order
  const algorithmSteps = [
    'deviceFabrication',
    'cooling',
    'hamiltonianFormation',
    'energySpectrum',
    'qubitInitialization',
    'controlPulses',
    'singleQubitGates',
    'decoherence',
    'measurement'
  ];

  // State management
  const [currentStep, setCurrentStep] = useState(algorithmSteps[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(2000); // ms between steps
  const [isSimulating, setIsSimulating] = useState(false);
  
  // Physics parameters
  const [parameters, setParameters] = useState({
    josephsonEnergy: 50,      // EJ - Josephson energy
    chargingEnergy: 10,       // EC - charging energy
    offsetCharge: 0,          // ng - offset charge
    driveAmplitude: 0,        // Drive amplitude for control pulses
    driveFrequency: 0,        // Drive frequency for resonant control
    temperature: 0,           // T - temperature in millikelvin
    relaxationTime: 100,      // T1 - relaxation time in microseconds
    dephaseTime: 50,          // T2 - dephasing time in microseconds
  });

  // Derived parameters
  const EJ_EC_ratio = parameters.josephsonEnergy / parameters.chargingEnergy;
  
  // Function to update state history - defined early to avoid reference issues
  const updateStateHistory = useCallback((newState) => {
    const probs = calculateProbabilities(newState);
    setStateHistory(prev => [...prev, {
      time: prev.length,
      prob0: probs.prob0,
      prob1: probs.prob1
    }]);
  }, []);

  // Visualization states
  const [qubitState, setQubitState] = useState({
    alpha: { real: 1, imag: 0 },
    beta: { real: 0, imag: 0 }
  });
  const [stateHistory, setStateHistory] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedGate, setSelectedGate] = useState('hadamard');
  const [energyLevels, setEnergyLevels] = useState([]);
  const [subStepIndex, setSubStepIndex] = useState(0);
  const [totalSubSteps, setTotalSubSteps] = useState(1);
  const [drivePulseActive, setDrivePulseActive] = useState(false);
  const [measurementResult, setMeasurementResult] = useState(null);
  
  // Step-by-step substep explanations
  const [subStepExplanations, setSubStepExplanations] = useState([]);
  
  // Get the index of the current step
  const currentStepIndex = algorithmSteps.indexOf(currentStep);
  
  // Define substeps for each main step
  const generateSubsteps = useCallback((step) => {
    switch(step) {
      case 'deviceFabrication':
        return [
          "Fabricating the superconducting circuit on a silicon substrate",
          "Creating the Josephson junction with aluminum-aluminum oxide-aluminum layers",
          "Adding capacitive shunts and control/readout lines"
        ];
      case 'cooling':
        return [
          "Placing the device in a dilution refrigerator",
          "Cooling down to approximately 20 millikelvin",
          "Filtering control lines to reduce noise and thermal excitations"
        ];
      case 'hamiltonianFormation':
        return [
          "Setting up the quantum Hamiltonian with charging and Josephson terms",
          "Optimizing the EJ/EC ratio to reduce charge noise sensitivity",
          "Calculating potential energy landscape and wave functions"
        ];
      case 'energySpectrum':
        return [
          "Computing lowest energy eigenstates by diagonalizing the Hamiltonian",
          "Analyzing the anharmonicity (energy difference between transitions)",
          "Identifying the optimal qubit frequency for control operations"
        ];
      case 'qubitInitialization':
        return [
          "Allowing thermal relaxation to the ground state",
          "Verifying ground state population through measurement",
          "Preparing for quantum operations"
        ];
      case 'controlPulses':
        return [
          "Generating microwave pulses at the qubit transition frequency",
          "Calibrating pulse amplitude and duration for specific rotations",
          "Implementing pulse shaping to reduce leakage to higher states"
        ];
      case 'singleQubitGates':
        return [
          "Performing X-gate (π-pulse) for bit flip operation",
          "Implementing Y-gate with appropriate phase shift",
          "Creating superposition with Hadamard-like gates (π/2 pulses)"
        ];
      case 'decoherence':
        return [
          "Monitoring amplitude damping (T1 relaxation)",
          "Observing phase damping (T2 dephasing)",
          "Analyzing the impact of decoherence on qubit fidelity"
        ];
      case 'measurement':
        return [
          "Coupling qubit to readout resonator",
          "Sending probe signal through the resonator",
          "Detecting state-dependent phase shift to determine qubit state"
        ];
      default:
        return ["No substeps available"];
    }
  }, []);

  // Calculate energy levels based on transmon parameters
  const calculateEnergyLevels = useCallback(() => {
    const numLevels = 5; // Show 5 energy levels (0-4)
    const ej = parameters.josephsonEnergy;
    const ec = parameters.chargingEnergy;
    const ng = parameters.offsetCharge;
    const ejec = ej / ec;
    
    // Calculate energy levels using simplified harmonic oscillator approximation with anharmonicity
    // In reality, we'd need to diagonalize the Hamiltonian for precise values
    const levels = [];
    
    for (let n = 0; n < numLevels; n++) {
      // Base harmonic oscillator energy: ℏω(n+1/2) with ℏω ≈ sqrt(8*E_J*E_C)
      // With anharmonicity correction: -E_C/12 * (n^2 + n + 1/2)
      const baseEnergy = Math.sqrt(8 * ej * ec) * (n + 0.5);
      const anharmonicity = -ec * (n * n + n + 0.5) / 12;
      
      // Small ng-dependent term for charge dispersion (simplified)
      const chargeDispersion = n > 0 ? ec * Math.exp(-Math.sqrt(8 * ejec)) * Math.cos(2 * Math.PI * ng) * n * 0.5 : 0;
      
      // Total energy
      const energy = baseEnergy + anharmonicity + chargeDispersion;
      
      levels.push({
        level: n,
        energy: energy,
        transition: n > 0 ? energy - levels[n-1].energy : 0
      });
    }
    
    return levels;
  }, [parameters]);
  
  // Update visualization states based on the current step
  const updateSimulationState = useCallback((step) => {
    switch(step) {
      case 'deviceFabrication':
        // Reset to initial state
        setParameters({
          josephsonEnergy: 50,
          chargingEnergy: 10,
          offsetCharge: 0,
          driveAmplitude: 0,
          driveFrequency: 0,
          temperature: 0,
          relaxationTime: 100,
          dephaseTime: 50,
        });
        // Reset qubit state
        setQubitState({
          alpha: { real: 1, imag: 0 },
          beta: { real: 0, imag: 0 }
        });
        setStateHistory([]);
        setEnergyLevels([]);
        setMeasurementResult(null);
        break;
      
      case 'cooling':
        // Lower temperature
        setParameters(prev => ({
          ...prev,
          temperature: 20, // 20 mK
        }));
        break;
      
      case 'hamiltonianFormation':
        // Set the key transmon parameters
        setParameters(prev => ({
          ...prev,
          josephsonEnergy: 50,
          chargingEnergy: 5,
          offsetCharge: 0,
        }));
        
        // Calculate energy levels
        setEnergyLevels(calculateEnergyLevels());
        break;
      
      case 'energySpectrum':
        // Recalculate energy levels with current parameters
        setEnergyLevels(calculateEnergyLevels());
        break;
      
      case 'qubitInitialization':
        // Initialize qubit in |0⟩ state
        setQubitState({
          alpha: { real: 1, imag: 0 },
          beta: { real: 0, imag: 0 }
        });
        setStateHistory([{
          time: 0,
          prob0: 1,
          prob1: 0
        }]);
        break;
      
      case 'controlPulses':
        // Set up drive parameters
        setParameters(prev => ({
          ...prev,
          driveAmplitude: 50,
          driveFrequency: calculateEnergyLevels()[1].energy - calculateEnergyLevels()[0].energy
        }));
        break;
      
      case 'singleQubitGates':
        // Apply Hadamard gate to demonstrate
        if (subStepIndex === 1) {
          // Apply X-gate
          const newState = applyQuantumGate('pauliX', qubitState, quantumGates);
          setQubitState(newState);
          const probs = calculateProbabilities(newState);
          setStateHistory(prev => [...prev, {
            time: prev.length,
            prob0: probs.prob0,
            prob1: probs.prob1
          }]);
        } else if (subStepIndex === 2) {
          // Apply Hadamard gate
          const newState = applyQuantumGate('hadamard', qubitState, quantumGates);
          setQubitState(newState);
          const probs = calculateProbabilities(newState);
          setStateHistory(prev => [...prev, {
            time: prev.length,
            prob0: probs.prob0,
            prob1: probs.prob1
          }]);
        }
        break;
      
      case 'decoherence':
        // Demonstrate decoherence effects
        if (subStepIndex === 0) {
          // Start with a superposition state
          const hadamardState = applyQuantumGate('hadamard', {
            alpha: { real: 1, imag: 0 },
            beta: { real: 0, imag: 0 }
          }, quantumGates);
          
          setQubitState(hadamardState);
          setStateHistory([{
            time: 0,
            prob0: 0.5,
            prob1: 0.5
          }]);
        } else if (subStepIndex === 1) {
          // T1 relaxation effect - gradually return to |0⟩
          const t1Effect = 0.2; // Partial relaxation
          setQubitState(prev => {
            const newAlpha = { 
              real: Math.sqrt(prev.alpha.real * prev.alpha.real + prev.alpha.imag * prev.alpha.imag + t1Effect * (prev.beta.real * prev.beta.real + prev.beta.imag * prev.beta.imag)), 
              imag: 0 
            };
            const newBeta = { 
              real: Math.sqrt((1 - t1Effect) * (prev.beta.real * prev.beta.real + prev.beta.imag * prev.beta.imag)), 
              imag: prev.beta.imag 
            };
            
            const probs = {
              prob0: newAlpha.real * newAlpha.real,
              prob1: newBeta.real * newBeta.real
            };
            
            setStateHistory(history => [...history, {
              time: history.length,
              prob0: probs.prob0,
              prob1: probs.prob1
            }]);
            
            return { alpha: newAlpha, beta: newBeta };
          });
        } else if (subStepIndex === 2) {
          // T2 dephasing effect - lose phase information
          setQubitState(prev => {
            // Maintain amplitude but lose phase coherence
            const t2Effect = 0.8; // Significant dephasing
            const phaseShift = t2Effect * Math.PI / 2;
            
            return {
              alpha: prev.alpha,
              beta: {
                real: prev.beta.real * Math.cos(phaseShift) - prev.beta.imag * Math.sin(phaseShift),
                imag: prev.beta.real * Math.sin(phaseShift) + prev.beta.imag * Math.cos(phaseShift)
              }
            };
          });
          
          // Update state history
          setStateHistory(prev => [...prev, {
            time: prev.length,
            prob0: 0.75, // Approaching |0⟩ due to relaxation
            prob1: 0.25
          }]);
        }
        break;
      
      case 'measurement':
        // Perform measurement in final substep
        if (subStepIndex === 2) {
          const { prob0, prob1 } = calculateProbabilities(qubitState);
          const result = Math.random() < prob0 ? 0 : 1;
          
          // Set measurement result
          setMeasurementResult(result);
          
          // Collapse state
          setTimeout(() => {
            setQubitState({
              alpha: { real: result === 0 ? 1 : 0, imag: 0 },
              beta: { real: result === 1 ? 1 : 0, imag: 0 }
            });
            
            setStateHistory(prev => [...prev, {
              time: prev.length,
              prob0: result === 0 ? 1 : 0,
              prob1: result === 1 ? 1 : 0
            }]);
          }, 500);
        }
        break;
      
      default:
        break;
    }
  }, [
    applyQuantumGate, 
    calculateEnergyLevels, 
    calculateProbabilities, 
    qubitState, 
    quantumGates, 
    subStepIndex
  ]);
  
  // Apply a drive pulse
  const applyDrivePulse = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDrivePulseActive(true);
    
    // Simulate rotation based on pulse parameters
    const rotationAngle = (parameters.driveAmplitude / 100) * Math.PI; // 0-100% corresponds to 0-π radians
    
    // Apply rotation around X-axis (simplified)
    setTimeout(() => {
      const rotationMatrix = {
        name: 'Rotation',
        matrix: [
          [{ real: Math.cos(rotationAngle/2), imag: 0 }, { real: 0, imag: -Math.sin(rotationAngle/2) }],
          [{ real: 0, imag: -Math.sin(rotationAngle/2) }, { real: Math.cos(rotationAngle/2), imag: 0 }]
        ]
      };
      
      const newState = applyQuantumGate('rotation', qubitState, { rotation: rotationMatrix });
      setQubitState(newState);
      
      // Update state history directly instead of using the separate function
      const probs = calculateProbabilities(newState);
      setStateHistory(prev => [...prev, {
        time: prev.length,
        prob0: probs.prob0,
        prob1: probs.prob1
      }]);
      
      setIsAnimating(false);
      setDrivePulseActive(false);
    }, 1000);
  }, [isAnimating, parameters.driveAmplitude, qubitState, calculateProbabilities]);
  
  // Apply a quantum gate
  const applyGate = useCallback((gate) => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    // Apply the selected gate
    setTimeout(() => {
      const newState = applyQuantumGate(gate, qubitState, quantumGates);
      setQubitState(newState);
      
      // Update state history directly
      const probs = calculateProbabilities(newState);
      setStateHistory(prev => [...prev, {
        time: prev.length,
        prob0: probs.prob0,
        prob1: probs.prob1
      }]);
      
      setIsAnimating(false);
    }, 500);
  }, [isAnimating, quantumGates, qubitState, calculateProbabilities]);
  
  // UI navigation and control functions
  const nextStep = useCallback(() => {
    if (isSimulating) return;
    setIsSimulating(true);
    
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex < algorithmSteps.length - 1) {
      const nextStep = algorithmSteps[currentIndex + 1];
      
      // Generate substeps for the next step
      const newSubsteps = generateSubsteps(nextStep);
      setSubStepExplanations(newSubsteps);
      setSubStepIndex(0);
      setTotalSubSteps(newSubsteps.length);
      
      setCurrentStep(nextStep);
      
      // Update simulation state based on the new step
      updateSimulationState(nextStep);
    }
    
    setTimeout(() => {
      setIsSimulating(false);
    }, 500);
  }, [algorithmSteps, currentStep, isSimulating, generateSubsteps, updateSimulationState]);
  
  const prevStep = useCallback(() => {
    if (isSimulating) return;
    setIsSimulating(true);
    
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex > 0) {
      const prevStep = algorithmSteps[currentIndex - 1];
      
      // Generate substeps for the previous step
      const newSubsteps = generateSubsteps(prevStep);
      setSubStepExplanations(newSubsteps);
      setSubStepIndex(0);
      setTotalSubSteps(newSubsteps.length);
      
      setCurrentStep(prevStep);
      
      // Update simulation state based on the new step
      updateSimulationState(prevStep);
    }
    
    setTimeout(() => {
      setIsSimulating(false);
    }, 500);
  }, [algorithmSteps, currentStep, isSimulating, generateSubsteps, updateSimulationState]);
  
  const nextSubStep = useCallback(() => {
    if (subStepIndex < totalSubSteps - 1) {
      setSubStepIndex(prev => prev + 1);
      
      // Update state for this substep
      updateSimulationState(currentStep);
    } else {
      // Move to the next main step if we're at the last substep
      nextStep();
    }
  }, [subStepIndex, totalSubSteps, currentStep, nextStep, updateSimulationState]);
  
  const prevSubStep = useCallback(() => {
    if (subStepIndex > 0) {
      setSubStepIndex(prev => prev - 1);
      
      // Update state for this substep
      updateSimulationState(currentStep);
    } else {
      // Move to the previous main step's last substep if we're at the first substep
      const currentIndex = algorithmSteps.indexOf(currentStep);
      if (currentIndex > 0) {
        prevStep();
        // Set to last substep of previous step
        const prevSubsteps = generateSubsteps(algorithmSteps[currentIndex - 1]);
        setSubStepIndex(prevSubsteps.length - 1);
      }
    }
  }, [subStepIndex, currentStep, algorithmSteps, prevStep, generateSubsteps, updateSimulationState]);
  
  // Function to run automatic playback
  const togglePlayback = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying]);
  
  // Reset the entire simulation
  const resetSimulation = useCallback(() => {
    setCurrentStep(algorithmSteps[0]);
    setSubStepIndex(0);
    const initialSubsteps = generateSubsteps(algorithmSteps[0]);
    setSubStepExplanations(initialSubsteps);
    setTotalSubSteps(initialSubsteps.length);
    
    // Reset all visualization states
    setQubitState({
      alpha: { real: 1, imag: 0 },
      beta: { real: 0, imag: 0 }
    });
    setStateHistory([]);
    setEnergyLevels([]);
    
    // Reset parameters to default values
    setParameters({
      josephsonEnergy: 50,
      chargingEnergy: 10,
      offsetCharge: 0,
      driveAmplitude: 0,
      driveFrequency: 0,
      temperature: 0,
      relaxationTime: 100,
      dephaseTime: 50,
    });
    
    setIsPlaying(false);
    setIsSimulating(false);
    setDrivePulseActive(false);
    setMeasurementResult(null);
  }, [algorithmSteps, generateSubsteps]);
  
  // Handle automatic playback
  useEffect(() => {
    let intervalId;
    
    if (isPlaying) {
      intervalId = setInterval(() => {
        nextSubStep();
      }, playbackSpeed);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, playbackSpeed, nextSubStep]);
  
  // Initialize substep explanations when component mounts
  useEffect(() => {
    const initialSubsteps = generateSubsteps(algorithmSteps[0]);
    setSubStepExplanations(initialSubsteps);
    setTotalSubSteps(initialSubsteps.length);
  }, [generateSubsteps, algorithmSteps]);
  
  // Calculate energy levels when parameters change
  useEffect(() => {
    if (currentStep === 'hamiltonianFormation' || 
        currentStep === 'energySpectrum' || 
        currentStep === 'controlPulses') {
      setEnergyLevels(calculateEnergyLevels());
    }
  }, [parameters, currentStep, calculateEnergyLevels]);
  
  // Format complex number for display
  const formatComplex = (num) => {
    if (!num) return '0';
    
    if (typeof num === 'number') {
      return num.toFixed(2);
    }
    
    let text = num.real.toFixed(2);
    if (num.imag >= 0) text += '+';
    text += num.imag.toFixed(2) + 'i';
    
    return text;
  };
  
  // Render the parameter controls
  const renderParameterControls = () => {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-medium text-gray-900">Transmon Parameters</h3>
        
        {/* Main Parameters */}
        {Object.entries({
          josephsonEnergy: "Josephson Energy (EJ)",
          chargingEnergy: "Charging Energy (EC)",
          offsetCharge: "Offset Charge (ng)",
        }).map(([key, label]) => (
          <div key={key} className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {label}
                </label>
                <InfoTooltip 
                  title={label}
                  content={`This parameter controls the ${
                    key === 'josephsonEnergy' ? 'strength of the Josephson junction, which creates a cosine potential' : 
                    key === 'chargingEnergy' ? 'energy cost associated with adding charge to the island' : 
                    'background charge environment, which affects energy levels'
                  }`}
                />
              </div>
              <span className="text-sm text-gray-500">
                {key === 'offsetCharge' 
                  ? parameters[key].toFixed(2) 
                  : parameters[key].toFixed(0)}
              </span>
            </div>
            <input 
              type="range"
              value={parameters[key]}
              onChange={(e) => setParameters(prev => ({
                ...prev,
                [key]: Number(e.target.value)
              }))}
              min={key === 'offsetCharge' ? -0.5 : key === 'chargingEnergy' ? 1 : 10}
              max={key === 'offsetCharge' ? 0.5 : key === 'chargingEnergy' ? 20 : 100}
              step={key === 'offsetCharge' ? 0.01 : 1}
              className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer"
              disabled={
                !(currentStep === 'hamiltonianFormation' || 
                  currentStep === 'energySpectrum') ||
                isPlaying
              }
            />
          </div>
        ))}
        
        {/* Drive Parameters - Only enabled during control pulse step */}
        {(currentStep === 'controlPulses' || currentStep === 'singleQubitGates') && (
          <>
            <h4 className="text-md font-medium text-gray-700 mt-6">Drive Parameters</h4>
            
            {Object.entries({
              driveAmplitude: "Amplitude",
              driveFrequency: "Frequency",
            }).map(([key, label]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      {label}
                    </label>
                    <InfoTooltip 
                      title={`Drive ${label}`}
                      content={`Controls the ${
                        key === 'driveAmplitude' ? 'strength of the drive pulse, which determines the rotation angle' : 
                        'frequency of the drive pulse, which should match the qubit frequency for resonant driving'
                      }`}
                    />
                  </div>
                  <span className="text-sm text-gray-500">
                    {parameters[key].toFixed(1)}
                    {key === 'driveFrequency' ? ' MHz' : '%'}
                  </span>
                </div>
                <input 
                  type="range"
                  value={parameters[key]}
                  onChange={(e) => setParameters(prev => ({
                    ...prev,
                    [key]: Number(e.target.value)
                  }))}
                  min={0}
                  max={key === 'driveFrequency' ? 200 : 100}
                  step={0.1}
                  className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer"
                  disabled={!(currentStep === 'controlPulses') || isPlaying}
                />
              </div>
            ))}
            
            {currentStep === 'controlPulses' && (
              <button
                onClick={applyDrivePulse}
                disabled={isAnimating || drivePulseActive || isPlaying}
                className={`mt-4 w-full py-2 px-4 rounded-lg text-white ${
                  isAnimating || drivePulseActive || isPlaying 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {drivePulseActive ? 'Applying Pulse...' : 'Apply Drive Pulse'}
              </button>
            )}
          </>
        )}
        
        {/* Decoherence Parameters - Only shown during decoherence step */}
        {currentStep === 'decoherence' && (
          <>
            <h4 className="text-md font-medium text-gray-700 mt-6">Decoherence Times</h4>
            
            {Object.entries({
              relaxationTime: "T1 Relaxation",
              dephaseTime: "T2 Dephasing",
            }).map(([key, label]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      {label}
                    </label>
                    <InfoTooltip 
                      title={label}
                      content={`${
                        key === 'relaxationTime' ? 'Time constant for energy relaxation from |1⟩ to |0⟩' : 
                        'Time constant for phase information loss due to environmental fluctuations'
                      }`}
                    />
                  </div>
                  <span className="text-sm text-gray-500">{parameters[key]} μs</span>
                </div>
                <input 
                  type="range"
                  value={parameters[key]}
                  onChange={(e) => setParameters(prev => ({
                    ...prev,
                    [key]: Number(e.target.value)
                  }))}
                  min={10}
                  max={200}
                  className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer"
                  disabled={isPlaying}
                />
              </div>
            ))}
          </>
        )}
        
        {/* Additional information */}
        <div className="bg-gray-50 p-3 rounded-lg text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">EJ/EC Ratio:</span>
            <span className={EJ_EC_ratio > 50 ? 'text-green-600 font-medium' : 'text-amber-600'}>
              {EJ_EC_ratio.toFixed(1)}
            </span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-gray-600">Operating Regime:</span>
            <span className={EJ_EC_ratio > 50 ? 'text-green-600 font-medium' : 'text-amber-600'}>
              {EJ_EC_ratio > 50 ? 'Transmon' : EJ_EC_ratio > 20 ? 'Marginal' : 'Charge Qubit'}
            </span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-gray-600">Charge Noise Sensitivity:</span>
            <span className={EJ_EC_ratio > 50 ? 'text-green-600 font-medium' : 'text-amber-600'}>
              {EJ_EC_ratio > 50 ? 'Low' : EJ_EC_ratio > 20 ? 'Medium' : 'High'}
            </span>
          </div>
          {EJ_EC_ratio < 30 && (
            <div className="mt-2 text-center text-amber-600 text-xs">
              Warning: EJ/EC is too low for ideal transmon operation
            </div>
          )}
          {EJ_EC_ratio > 50 && (
            <div className="mt-2 text-center text-green-600 text-xs">
              Optimal transmon regime: EJ/EC {'>'}  50
            </div>
          )}
        </div>
      </div>
    );
  };
  
  // Render the transmon device visualization
  const renderDeviceVisualization = () => {
    // Calculate energy levels for potential well visualization
    const wellEnergies = calculateEnergyLevels().slice(0, 4);
    const EjScale = parameters.josephsonEnergy / 20;
    const anharmonicity = parameters.chargingEnergy / 2;
    
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">
            Transmon Qubit Visualization
          </h3>
          <div className="flex items-center">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              EJ_EC_ratio > 50 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {EJ_EC_ratio > 50 ? 'Optimal Transmon Regime' : 'Sub-optimal Regime'}
            </span>
          </div>
        </div>

        <div className="relative w-full h-[1000px] bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
          <svg viewBox="0 0 400 1000" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="chip-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4a9eff" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.8" />
              </linearGradient>
              
              {/* Glow filter for active elements */}
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              
              {/* Pulse animation for drive */}
              <animate 
                id="pulseAnimation"
                attributeName="opacity"
                values="0.5;1;0.5"
                dur="1s"
                repeatCount="indefinite"
              />
            </defs>

            {/* Background */}
            <rect x="0" y="0" width="400" height="350" fill="#f8fafc" />
            
            {/* Substrate */}
            <rect x="0" y="220" width="400" height="60" fill="#e5e7eb" />
            <text x="200" y="250" textAnchor="middle" fill="#4b5563" fontSize="10">Silicon Substrate</text>
            
            {/* Circuit diagram view - more accurate representation */}
            {currentStep === 'deviceFabrication' && (
              <>
                {/* Physical layout of transmon */}
              {/* Physical layout of transmon */}
                <g transform="translate(50, 80)">
                  <rect width="300" height="120" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1" rx="4" />
                  <text x="150" y="-15" textAnchor="middle" fill="#3b82f6" fontSize="14" fontWeight="bold">
                    Transmon Physical Layout
                  </text>
                  
                  {/* Center Island */}
                  <rect x="120" y="40" width="60" height="40" fill="#bfdbfe" stroke="#2563eb" strokeWidth="1" />
                  <text x="150" y="65" textAnchor="middle" fill="#1e40af" fontSize="12">
                    Island
                  </text>
                  
                  {/* Josephson Junction */}
                  <line x1="120" y1="60" x2="105" y2="60" stroke="#4f46e5" strokeWidth="3" />
                  <line x1="105" y1="50" x2="105" y2="70" stroke="#4f46e5" strokeWidth="1" />
                  <line x1="105" y1="60" x2="90" y2="60" stroke="#4f46e5" strokeWidth="3" />
                  <text x="105" y="80" textAnchor="middle" fill="#4f46e5" fontSize="10">
                    Junction
                  </text>
                  
                  {/* Ground plane */}
                  <rect x="70" y="90" width="160" height="10" fill="#94a3b8" />
                  <text x="150" y="110" textAnchor="middle" fill="#64748b" fontSize="10">
                    Ground Plane
                  </text>
                  
                  {/* Capacitor pads */}
                  <rect x="180" y="40" width="60" height="40" fill="#93c5fd" stroke="#2563eb" strokeWidth="1" />
                  <text x="210" y="65" textAnchor="middle" fill="#1e40af" fontSize="12">
                    Capacitor
                  </text>
                  
                  {/* Control line */}
                  <line x1="0" y1="30" x2="300" y2="30" stroke="#64748b" strokeWidth="1" strokeDasharray="5,2" />
                  <text x="20" y="20" fill="#64748b" fontSize="10">
                    Control Line
                  </text>
                  
                  {/* Readout line */}
                  <line x1="150" y1="90" x2="150" y2="120" stroke="#10b981" strokeWidth="2" />
                  <text x="170" y="110" fill="#10b981" fontSize="10">
                    Readout
                  </text>
                </g>
              </>
            )}
            
            {/* Circuit schematic view - appears after fabrication */}
            {currentStep !== 'deviceFabrication' && (
              <>
                {/* Circuit schematic of transmon */}
                <g transform="translate(50, 60)">
                  <rect width="300" height="80" fill="#f0f9ff" stroke="#0ea5e9" strokeWidth="1" rx="4" opacity="0.5" />
                  <text x="150" y="-10" textAnchor="middle" fill="#0284c7" fontSize="12" fontWeight="bold">
                    Transmon Circuit Schematic
                  </text>
                  
                  {/* Josephson Junction */}
                  <line x1="130" y1="40" x2="170" y2="40" stroke="#4f46e5" strokeWidth="2" />
                  <rect x="140" y="35" width="20" height="10" fill="none" stroke="#4f46e5" strokeWidth="1" />
                  <line x1="140" y1="35" x2="160" y2="45" stroke="#4f46e5" strokeWidth="1" />
                  <text x="150" y="55" textAnchor="middle" fill="#4f46e5" fontSize="10">
                    Josephson Junction (EJ)
                  </text>
                  
                  {/* Capacitor */}
                  <line x1="130" y1="20" x2="170" y2="20" stroke="#f59e0b" strokeWidth="2" />
                  <line x1="130" y1="10" x2="130" y2="30" stroke="#f59e0b" strokeWidth="2" />
                  <line x1="170" y1="10" x2="170" y2="30" stroke="#f59e0b" strokeWidth="2" />
                  <text x="210" y="20" textAnchor="start" fill="#f59e0b" fontSize="10">
                    Shunt Capacitor (EC)
                  </text>
                  
                  {/* Ground */}
                  <line x1="150" y1="40" x2="150" y2="60" stroke="#64748b" strokeWidth="2" />
                  <line x1="140" y1="60" x2="160" y2="60" stroke="#64748b" strokeWidth="2" />
                  <line x1="143" y1="65" x2="157" y2="65" stroke="#64748b" strokeWidth="2" />
                  <line x1="146" y1="70" x2="154" y2="70" stroke="#64748b" strokeWidth="2" />

                  {/* Visualization of EJ and EC strength */}
                  <g transform="translate(240, 40)">
                    <rect width="50" height="8" fill="#e0e7ff" stroke="#6366f1" strokeWidth="1" />
                    <rect width={Math.min(50, parameters.josephsonEnergy / 2)} height="8" fill="#6366f1" />
                    <text x="25" y="25" textAnchor="middle" fill="#6366f1" fontSize="8">
                      EJ: {parameters.josephsonEnergy}
                    </text>
                    
                    <rect y="30" width="50" height="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
                    <rect y="30" width={Math.min(50, parameters.chargingEnergy * 5)} height="8" fill="#f59e0b" />
                    <text x="25" y="50" textAnchor="middle" fill="#f59e0b" fontSize="8">
                      EC: {parameters.chargingEnergy}
                    </text>
                  </g>
                </g>
              </>
            )}
            
            {/* Potential well and energy levels - more accurate representation */}
            {(currentStep === 'hamiltonianFormation' || 
              currentStep === 'energySpectrum') && (
              <g transform="translate(50, 250)">
                <rect width="300" height="240" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1" />
                <text x="150" y="-15" textAnchor="middle" fill="#374151" fontSize="14" fontWeight="bold">
                  Potential Energy and Wave Functions
                </text>
                
                {/* Coordinate axes */}
                <line x1="30" y1="180" x2="270" y2="180" stroke="#64748b" strokeWidth="1" />
                <line x1="150" y1="20" x2="150" y2="180" stroke="#64748b" strokeWidth="1" />
                
                {/* Axis labels */}
                <text x="150" y="200" textAnchor="middle" fill="#64748b" fontSize="12">Phase (φ)</text>
                <text x="15" y="100" textAnchor="middle" fill="#64748b" fontSize="12" transform="rotate(-90, 15, 100)">Energy</text>
                
                {/* Draw cosine potential well - properly scaled */}
                <path 
                  d={`M 30 ${180 - EjScale * Math.cos(0)} 
                      ${Array.from({length: 120}, (_, i) => {
                        const x = 30 + i * 2;
                        const phi = (i / 60) * Math.PI - Math.PI;
                        const y = 180 - EjScale * Math.cos(phi);
                        return `L ${x} ${y}`;
                      }).join(' ')}`}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                />
                
                {/* Energy levels with proper anharmonicity */}
                {wellEnergies.map((level, i) => {
                  // Position energy levels with proper anharmonic spacing
                  const baseY = 180 - EjScale - 5; // Position of ground state
                  // Increasing anharmonicity for higher states
                  const spacing = i === 0 ? 0 : 
                                 i === 1 ? 25 : 
                                 i === 2 ? 25 - anharmonicity : 
                                 25 - 2 * anharmonicity;
                  const y = baseY - i * spacing;
                  
                  // Draw horizontal line for energy level
                  return (
                    <g key={`energy-level-${i}`}>
                      <line 
                        x1={90} 
                        y1={y} 
                        x2={210} 
                        y2={y} 
                        stroke={i === 0 ? "#22c55e" : 
                               i === 1 ? "#3b82f6" : 
                               i === 2 ? "#f59e0b" : 
                               "#ef4444"}
                        strokeWidth="2"
                        strokeDasharray={i === 0 ? "none" : "4,2"}
                      />
                      
                      {/* Draw wave function */}
                      <path 
                        d={`M 90 ${y} 
                            ${Array.from({length: 60}, (_, j) => {
                              const x = 90 + j * 2;
                              const phi = (j / 30) * Math.PI - Math.PI/2;
                              
                              // Simplified wave functions
                              let waveform = 0;
                              if (i === 0) {
                                // Ground state - Gaussian-like
                                waveform = 10 * Math.exp(-Math.pow(phi, 2) * 2);
                              } else if (i === 1) {
                                // First excited - single node
                                waveform = 10 * phi * Math.exp(-Math.pow(phi, 2) * 1.8);
                              } else if (i === 2) {
                                // Second excited - two nodes
                                waveform = 10 * (2 * Math.pow(phi, 2) - 1) * Math.exp(-Math.pow(phi, 2) * 1.6);
                              } else {
                                // Third excited - three nodes
                                waveform = 10 * phi * (3 * Math.pow(phi, 2) - 2) * Math.exp(-Math.pow(phi, 2) * 1.4);
                              }
                              
                              return `L ${x} ${y - waveform}`;
                            }).join(' ')}`}
                        fill="none"
                        stroke={i === 0 ? "#22c55e" : 
                               i === 1 ? "#3b82f6" : 
                               i === 2 ? "#f59e0b" : 
                               "#ef4444"}
                        strokeWidth="2"
                        strokeDasharray="3,1"
                        opacity="0.8"
                      />
                      
                      {/* Label */}
                      <text 
                        x="225" 
                        y={y + 5} 
                        fill={i === 0 ? "#22c55e" : 
                             i === 1 ? "#3b82f6" : 
                             i === 2 ? "#f59e0b" : 
                             "#ef4444"}
                        fontSize="14"
                        fontWeight="bold"
                      >
                        |{i}⟩
                      </text>
                    </g>
                  );
                })}
                
                {/* Anharmonicity annotation */}
                {wellEnergies.length >= 3 && (
                  <>
                    <line 
                      x1="250" 
                      y1={180 - EjScale - 5 - 25} 
                      x2="250" 
                      y2={180 - EjScale - 5 - 50} 
                      stroke="#6b7280" 
                      strokeWidth="1.5"
                      strokeDasharray="3,1"
                    />
                    <line 
                      x1="250" 
                      y1={180 - EjScale - 5 - 50} 
                      x2="250" 
                      y2={180 - EjScale - 5 - 50 + anharmonicity} 
                      stroke="#ef4444" 
                      strokeWidth="1.5"
                      strokeDasharray="3,1"
                    />
                    <text 
                      x="265" 
                      y={180 - EjScale - 5 - 35} 
                      fill="#6b7280" 
                      fontSize="12"
                    >
                      ω₀₁
                    </text>
                    <text 
                      x="265" 
                      y={180 - EjScale - 5 - 50 + anharmonicity/2} 
                      fill="#ef4444" 
                      fontSize="12"
                    >
                      α
                    </text>
                  </>
                )}
              </g>
            )}
            
            {/* Bloch sphere representation overlay for qubit state */}
            {(currentStep === 'qubitInitialization' || 
              currentStep === 'controlPulses' || 
              currentStep === 'singleQubitGates' || 
              currentStep === 'decoherence' || 
              currentStep === 'measurement') && (
              <g transform="translate(200, 480)">
                <circle r="80" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1" />
                
                <text x="0" y="-100" textAnchor="middle" fill="#374151" fontSize="12" fontWeight="bold">
                  Qubit State Representation
                </text>
                
                {/* Draw Bloch sphere coordinate axes */}
                <line x1="-80" y1="0" x2="80" y2="0" stroke="#d1d5db" strokeWidth="1" />
                <line x1="0" y1="-80" x2="0" y2="80" stroke="#d1d5db" strokeWidth="1" />
                <circle r="80" fill="none" stroke="#d1d5db" strokeWidth="1" />
                
                {/* Axis labels */}
                <text x="85" y="4" fill="#4b5563" fontSize="12">x</text>
                <text x="-5" y="-85" fill="#4b5563" fontSize="12">z</text>
                
                {/* |0⟩ and |1⟩ state labels */}
                <text x="0" y="-65" textAnchor="middle" fill="#22c55e" fontSize="12" fontWeight="bold">|0⟩</text>
                <text x="0" y="75" textAnchor="middle" fill="#ef4444" fontSize="12" fontWeight="bold">|1⟩</text>
                
                {/* +x and -x labels */}
                <text x="65" y="15" textAnchor="middle" fill="#3b82f6" fontSize="12">|+⟩</text>
                <text x="-65" y="15" textAnchor="middle" fill="#3b82f6" fontSize="12">|-⟩</text>
                
                {/* State vector */}
                {(() => {
                  const { alpha, beta } = qubitState;
                  const prob0 = alpha.real * alpha.real + alpha.imag * alpha.imag;
                  const prob1 = beta.real * beta.real + beta.imag * beta.imag;
                  
                  // Calculate theta (polar angle from z-axis)
                  const theta = Math.acos(2 * prob0 - 1);
                  
                  // Calculate phi (azimuthal angle in x-y plane)
                  let phi = 0;
                  if (Math.abs(beta.real) > 1e-10 || Math.abs(beta.imag) > 1e-10) {
                    phi = Math.atan2(beta.imag, beta.real);
                  }
                  
                  // Convert to Cartesian coordinates
                  const z = 70 * Math.cos(theta);
                  const x = 70 * Math.sin(theta) * Math.cos(phi);
                  const y = 70 * Math.sin(theta) * Math.sin(phi);
                  
                  return (
                    <>
                      {/* State vector arrow */}
                      <line 
                        x1="0" 
                        y1="0" 
                        x2={x} 
                        y2={-z} 
                        stroke="#8b5cf6" 
                        strokeWidth="3"
                      />
                      <circle 
                        cx={x} 
                        cy={-z} 
                        r="6" 
                        fill="#8b5cf6"
                      />
                      
                      {/* Projection to z-axis */}
                      <line 
                        x1="0" 
                        y1={-z} 
                        x2={x} 
                        y2={-z} 
                        stroke="#8b5cf6" 
                        strokeWidth="1.5"
                        strokeDasharray="3,2"
                        opacity="0.6"
                      />
                      <line 
                        x1="0" 
                        y1="0" 
                        x2="0" 
                        y2={-z} 
                        stroke="#8b5cf6" 
                        strokeWidth="1.5"
                        strokeDasharray="3,2"
                        opacity="0.6"
                      />
                    </>
                  );
                })()}
              </g>
            )}
            
            {/* Control pulse visualization - more detailed */}
            {currentStep === 'controlPulses' && (
              <g transform="translate(50, 150)">
                <text x="0" y="0" fill="#3b82f6" fontSize="11" fontWeight="bold">
                  Microwave Control Pulse
                </text>
                
                <rect x="0" y="10" width="300" height="80" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1" />
                
                {/* Pulse envelope and carrier wave */}
                {drivePulseActive ? (
                  <>
                    {/* Carrier wave */}
                    <path
                      d={`M 0 50 ${Array.from({length: 300}, (_, i) => {
                        const x = i;
                        const envelopeAmplitude = 
                          parameters.driveAmplitude / 4 * 
                          Math.exp(-Math.pow((i - 150) / 60, 2));
                        const carrierFreq = parameters.driveFrequency / 20;
                        const y = 50 - envelopeAmplitude * Math.sin(i * carrierFreq * 0.2);
                        return `L ${x} ${y}`;
                      }).join(' ')}`}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="1.5"
                    />
                    
                    {/* Pulse envelope */}
                    <path
                      d={`M 0 50 ${Array.from({length: 15}, (_, i) => {
                        const x = i * 20;
                        const envelopeAmplitude = 
                          parameters.driveAmplitude / 4 * 
                          Math.exp(-Math.pow((x - 150) / 60, 2));
                        return `L ${x} ${50 - envelopeAmplitude}`;
                      }).join(' ')} L 300 50`}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray="5,3"
                    />
                    
                    {/* Pulse parameter annotations */}
                    <text x="150" y="100" textAnchor="middle" fill="#3b82f6" fontSize="10">
                      Frequency: {parameters.driveFrequency.toFixed(1)} MHz
                    </text>
                    <text x="250" y="20" textAnchor="middle" fill="#f59e0b" fontSize="10">
                      Amplitude: {parameters.driveAmplitude}%
                    </text>
                  </>
                ) : (
                  <text x="150" y="50" textAnchor="middle" fill="#6b7280" fontSize="12">
                    Press "Apply Drive Pulse" to visualize
                  </text>
                )}
              </g>
            )}
            
            {/* Measurement process visualization - more detailed */}
            {currentStep === 'measurement' && (
              <g transform="translate(50, 150)">
                <text x="0" y="0" fill="#10b981" fontSize="11" fontWeight="bold">
                  Dispersive Readout
                </text>
                
                <rect x="0" y="10" width="300" height="80" fill="#f8fafc" stroke="#d1d5db" strokeWidth="1" />
                
                {/* Readout resonator frequency response */}
                {subStepIndex >= 1 && (
                  <>
                    {/* Frequency axis */}
                    <line x1="50" y1="70" x2="250" y2="70" stroke="#6b7280" strokeWidth="1" />
                    <text x="150" y="85" textAnchor="middle" fill="#6b7280" fontSize="10">
                      Frequency
                    </text>
                    
                    {/* Ground state resonator response */}
                    <path
                      d={`M 50 70 ${Array.from({length: 100}, (_, i) => {
                        const x = 50 + i * 2;
                        const resonatorFreq = 150;
                        const distance = Math.abs(x - resonatorFreq);
                        const lorentzian = 20 / (1 + Math.pow(distance / 10, 2));
                        return `L ${x} ${70 - lorentzian}`;
                      }).join(' ')}`}
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="2"
                    />
                    <text x="150" y="40" textAnchor="middle" fill="#22c55e" fontSize="10">
                      |0⟩ state
                    </text>
                    
                    {/* Excited state resonator response - shifted */}
                    <path
                      d={`M 50 70 ${Array.from({length: 100}, (_, i) => {
                        const x = 50 + i * 2;
                        const resonatorFreq = 130; // Shifted left
                        const distance = Math.abs(x - resonatorFreq);
                        const lorentzian = 20 / (1 + Math.pow(distance / 10, 2));
                        return `L ${x} ${70 - lorentzian}`;
                      }).join(' ')}`}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      strokeDasharray="3,2"
                    />
                    <text x="130" y="40" textAnchor="middle" fill="#ef4444" fontSize="10">
                      |1⟩ state
                    </text>
                    
                    {/* Probe frequency marker */}
                    <line x1="140" y1="30" x2="140" y2="70" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3,2" />
                    <text x="140" y="25" textAnchor="middle" fill="#3b82f6" fontSize="8">
                      Probe
                    </text>
                    
                    {/* Result indicators */}
                    {measurementResult !== null && (
                      <g transform="translate(270, 40)">
                        <circle 
                          r="15" 
                          fill={measurementResult === 0 ? "#22c55e" : "#ef4444"} 
                          filter="url(#glow)"
                        />
                        <text 
                          textAnchor="middle" 
                          dominantBaseline="middle" 
                          fill="white" 
                          fontSize="12"
                          fontWeight="bold"
                        >
                          {measurementResult}
                        </text>
                      </g>
                    )}
                  </>
                )}
              </g>
            )}
          </svg>
          
          {/* Qubit State Overlay */}
          {(currentStep === 'qubitInitialization' || 
            currentStep === 'controlPulses' || 
            currentStep === 'singleQubitGates' || 
            currentStep === 'decoherence' || 
            currentStep === 'measurement') && (
            <div className="absolute top-2 right-2 bg-white/90 px-4 py-2 rounded-lg shadow-sm backdrop-blur-sm z-10">
              <div className="text-sm font-mono text-gray-700 mb-1">
                Qubit State:
              </div>
              <div className="text-sm font-mono text-gray-700">
                |ψ⟩ = {formatComplex(qubitState.alpha)}|0⟩ + 
                {formatComplex(qubitState.beta)}|1⟩
              </div>
              <div className="grid grid-cols-2 gap-x-4 mt-2 text-xs">
                <div className="text-blue-600">
                  P(|0⟩) = {calculateProbabilities(qubitState).prob0.toFixed(2)}
                </div>
                <div className="text-purple-600">
                  P(|1⟩) = {calculateProbabilities(qubitState).prob1.toFixed(2)}
                </div>
              </div>
              <div className="mt-1 text-xs text-gray-500">
                {calculateProbabilities(qubitState).prob0 > 0.7 
                  ? "Mostly ground state" 
                  : calculateProbabilities(qubitState).prob1 > 0.7 
                  ? "Mostly excited state"
                  : "Superposition"}
              </div>
            </div>
          )}
        </div>
        
        {/* Explanatory panel for current step */}
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-sm text-blue-700">
          {currentStep === 'deviceFabrication' && (
            <p>The transmon qubit consists of a Josephson junction shunted by a large capacitor. This device is fabricated on a silicon substrate using electron-beam lithography and shadow evaporation techniques. The island is connected to the ground plane through the Josephson junction, which acts as a non-linear inductor.</p>
          )}
          {currentStep === 'cooling' && (
            <p>The device is cooled to millikelvin temperatures (~20mK) in a dilution refrigerator to maintain superconductivity in the aluminum components and minimize thermal excitations. At these temperatures, the energy gap of the superconductor (Δ ≈ 200 μeV) far exceeds thermal energy (kᵦT ≈ 1.7 μeV), ensuring proper superconducting behavior.</p>
          )}
          {currentStep === 'hamiltonianFormation' && (
            <p>The transmon Hamiltonian is H = 4E<sub>C</sub>(n-n<sub>g</sub>)<sup>2</sup> - E<sub>J</sub>cos(φ), where E<sub>C</sub> is the charging energy, E<sub>J</sub> is the Josephson energy, n<sub>g</sub> is the offset charge, n is the charge number operator, and φ is the phase operator. Operating in the regime where E<sub>J</sub>/E<sub>C</sub> ≫ 1 makes the transmon insensitive to charge noise.</p>
          )}
          {currentStep === 'energySpectrum' && (
            <p>The transmon's energy levels form an anharmonic oscillator, with a frequency ω<sub>01</sub> ≈ √(8E<sub>J</sub>E<sub>C</sub>) for the |0⟩ to |1⟩ transition, and anharmonicity α ≈ -E<sub>C</sub> making the |1⟩ to |2⟩ transition frequency lower. This anharmonicity allows selective addressing of the |0⟩↔|1⟩ transition while avoiding excitation to higher states.</p>
          )}
          {currentStep === 'qubitInitialization' && (
            <p>At millikelvin temperatures, the qubit naturally relaxes to its ground state |0⟩, as thermal excitations are minimal (k<sub>B</sub>T ≪ ℏω<sub>01</sub>). For a typical qubit frequency of 5 GHz, the thermal population of the excited state at 20 mK is less than 0.02%, ensuring reliable initialization.</p>
          )}
          {currentStep === 'controlPulses' && (
            <p>Control is achieved using resonant microwave pulses (typically 4-8 GHz) shaped with a Gaussian envelope to reduce spectral leakage. The pulse amplitude and duration control the rotation angle (a π-pulse causes a complete |0⟩ to |1⟩ flip), while the phase determines the rotation axis in the X-Y plane of the Bloch sphere.</p>
          )}
          {currentStep === 'singleQubitGates' && (
            <p>Single-qubit gates are implemented through carefully crafted microwave pulses. An X-gate (π-pulse around x-axis) flips between |0⟩ and |1⟩, a Y-gate rotates around y-axis, and Z-gates are implemented as virtual phase changes to subsequent pulses, requiring no physical operation in the transmon itself.</p>
          )}
          {currentStep === 'decoherence' && (
            <p>Decoherence affects the qubit through energy relaxation (T<sub>1</sub>) and dephasing (T<sub>2</sub>). T<sub>1</sub> processes include dielectric loss, quasiparticle tunneling, and radiation to the environment. T<sub>2</sub> processes include flux noise, photon shot noise in the coupled resonator, and two-level system fluctuators. Modern transmons achieve T<sub>1</sub> and T<sub>2</sub> times of 50-100 μs.</p>
          )}
          {currentStep === 'measurement' && (
            <p>The qubit state is measured using dispersive readout, where the qubit is coupled to a readout resonator. The resonator frequency shifts depending on the qubit state (dispersive shift). A microwave probe tone reflects with a state-dependent phase shift, which is amplified and detected to distinguish between |0⟩ and |1⟩ states with typical fidelities exceeding 98%.</p>
          )}
        </div>
      </div>
    );
  };
  
  // Render step navigation controls
  const renderStepControls = () => {
    return (
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Controls</h2>
        
        <div className="space-y-4">
          {/* Current Step Indicator */}
          <div className="text-center py-2 px-4 rounded-lg bg-blue-50 border border-blue-200">
            <span className="text-sm font-medium text-blue-700">Current Step:</span>
            <div className="mt-1 text-lg text-blue-700 font-medium">
              {stepExplanations[currentStep]?.title || "Unknown"}
            </div>
          </div>
          
          {/* Substep Indicator */}
          <div className="text-center py-2 px-4 rounded-lg bg-indigo-50 border border-indigo-200">
            <span className="text-sm font-medium text-indigo-700">Substep {subStepIndex + 1}/{totalSubSteps}:</span>
            <div className="mt-1 text-sm text-indigo-700">
              {subStepExplanations[subStepIndex]}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
              style={{ 
                width: `${(currentStepIndex * totalSubSteps + subStepIndex + 1) / 
                (algorithmSteps.length * totalSubSteps) * 100}%` 
              }}
            ></div>
          </div>
          
          {/* Playback Controls */}
          <div className="flex justify-center items-center space-x-2">
            <button
              onClick={prevSubStep}
              disabled={currentStepIndex === 0 && subStepIndex === 0 || isPlaying}
              className={`p-2 rounded-lg text-lg ${
                currentStepIndex === 0 && subStepIndex === 0 || isPlaying
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-indigo-600 hover:bg-indigo-50'
              }`}
            >
              <ChevronLeft size={24} />
            </button>
            
            <button
              onClick={togglePlayback}
              className={`p-2 rounded-lg ${
                isPlaying
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-green-100 text-green-600 hover:bg-green-200'
              }`}
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>
            
            <button
              onClick={nextSubStep}
              disabled={currentStepIndex === algorithmSteps.length - 1 && 
                        subStepIndex === totalSubSteps - 1 ||
                        isPlaying}
              className={`p-2 rounded-lg text-lg ${
                currentStepIndex === algorithmSteps.length - 1 && 
                subStepIndex === totalSubSteps - 1 || isPlaying
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-indigo-600 hover:bg-indigo-50'
              }`}
            >
              <ChevronRight size={24} />
            </button>
          </div>
          
          {/* Playback Speed */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Speed:</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseInt(e.target.value))}
              className="bg-white border border-gray-300 text-gray-700 text-sm rounded-lg p-1"
              disabled={isPlaying}
            >
              <option value="3000">Slow</option>
              <option value="2000">Normal</option>
              <option value="1000">Fast</option>
            </select>
          </div>
          
          {/* Step Navigation Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0 || isPlaying || isSimulating}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                currentStepIndex === 0 || isPlaying || isSimulating
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'
              }`}
            >
              <div className="flex items-center justify-center">
                <StepBack size={16} className="mr-1" />
                Prev Step
              </div>
            </button>
            
            <button
              onClick={nextStep}
              disabled={currentStepIndex === algorithmSteps.length - 1 || isPlaying || isSimulating}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                currentStepIndex === algorithmSteps.length - 1 || isPlaying || isSimulating
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <div className="flex items-center justify-center">
                Next Step
                <StepForward size={16} className="ml-1" />
              </div>
            </button>
          </div>
          
          {/* Reset Button */}
          <button
            onClick={resetSimulation}
            disabled={isPlaying || isSimulating}
            className={`w-full px-4 py-2 rounded-lg text-sm font-medium ${
              isPlaying || isSimulating
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-red-100 text-red-600 hover:bg-red-200'
            }`}
          >
            <div className="flex items-center justify-center">
              <RefreshCw size={16} className="mr-1" />
              Reset Simulation
            </div>
          </button>
        </div>
      </div>
    );
  };
  
  // Render algorithm steps list
  const renderStepsList = () => {
    return (
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Algorithm Steps</h2>
        
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {algorithmSteps.map((step) => (
            <StepExplanation 
              key={step} 
              step={step} 
              isActive={currentStep === step} 
            />
          ))}
        </div>
      </div>
    );
  };
  
  // Render qubit gate controls
  const renderGateControls = () => {
    if (currentStep !== 'singleQubitGates') {
      return null;
    }
    
    return (
      <div className="space-y-4 mt-6">
        <div className="flex items-center">
          <h3 className="text-lg font-medium text-gray-900">Quantum Gate Operations</h3>
          <InfoTooltip 
            title="Quantum Gates"
            content="Fundamental operations that manipulate quantum states. For transmon qubits, gates are implemented using precisely calibrated microwave pulses."
          />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(quantumGates).map(([key, gate]) => (
            <div key={key} className="relative">
              <button
                onClick={() => applyGate(key)}
                className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  selectedGate === key 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                disabled={isAnimating || isPlaying}
              >
                {gate.name}
              </button>
              <div className="absolute top-2 right-2">
                <InfoTooltip 
                  title={gate.name}
                  content={
                    key === 'hadamard' 
                      ? "Creates quantum superposition. Puts the qubit in an equal combination of both 0 and 1 states."
                      : key === 'pauliX'
                      ? "Quantum NOT gate. Flips the qubit state from 0 to 1 or vice versa."
                      : key === 'pauliY'
                      ? "Rotation around Y-axis. Useful for creating specific superpositions."
                      : "Phase flip gate. Changes the phase of the quantum state without changing probabilities."
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  // Render energy spectrum visualization
  const renderEnergySpectrum = () => {
    if (currentStep !== 'hamiltonianFormation' && 
        currentStep !== 'energySpectrum' && 
        currentStep !== 'controlPulses') {
      return null;
    }
    
    // Format data for visualization
    const spectrumData = energyLevels.map(level => ({
      id: `E${level.level}`,
      level: level.level,
      energy: level.energy,
      transition: level.transition,
      color: level.level === 0 ? "#22c55e" : 
             level.level === 1 ? "#3b82f6" : 
             level.level === 2 ? "#f59e0b" : 
             level.level === 3 ? "#ef4444" : "#8b5cf6"
    }));
    
    // Calculate qubit frequency and anharmonicity
    const qubitFrequency = energyLevels.length >= 2 ? 
      (energyLevels[1].energy - energyLevels[0].energy).toFixed(2) : "N/A";
    
    const anharmonicity = energyLevels.length >= 3 ? 
      ((energyLevels[2].energy - energyLevels[1].energy) - 
       (energyLevels[1].energy - energyLevels[0].energy)).toFixed(2) : "N/A";
    
    return (
      <div className="space-y-4 mt-6">
        <div className="flex items-center">
          <h3 className="text-lg font-medium text-gray-900">Energy Spectrum</h3>
          <InfoTooltip 
            title="Transmon Energy Spectrum"
            content="The transmon has anharmonic energy levels (unequally spaced), allowing selective addressing of the |0⟩ to |1⟩ transition without exciting higher levels."
          />
        </div>
        
        <div className="bg-white p-4 rounded-lg border">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={spectrumData}
                layout="vertical"
                margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number"
                  domain={[0, 'dataMax']}
                  label={{ value: 'Energy (arb. units)', position: 'bottom' }}
                />
                <YAxis 
                  type="category"
                  dataKey="id"
                  tick={{ fill: '#4b5563' }}
                />
                <Tooltip 
                  formatter={(value) => [`${value.toFixed(2)} units`, 'Energy']}
                  labelFormatter={(label) => `Energy level ${label.substring(1)}`}
                />
                <Bar 
                  dataKey="energy" 
                  maxBarSize={20}
                >
                  {spectrumData.map((entry, index) => (
                    <cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Energy level transitions */}
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded">
              <div className="font-medium text-gray-700 mb-1">Qubit Transition (ω<sub>01</sub>):</div>
              <div className="flex justify-between">
                <span>|0⟩ → |1⟩:</span>
                <span className="font-mono text-blue-600">{qubitFrequency} units</span>
              </div>
              <div className="mt-1 text-xs text-gray-600">
                This is the frequency used for qubit control pulses
              </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded">
              <div className="font-medium text-gray-700 mb-1">Anharmonicity (α):</div>
              <div className="flex justify-between">
                <span>ω<sub>12</sub> - ω<sub>01</sub>:</span>
                <span className="font-mono text-amber-600">{anharmonicity} units</span>
              </div>
              <div className="mt-1 text-xs text-gray-600">
                Negative anharmonicity allows selective qubit control
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-xs text-center text-gray-500">
            Transmon anharmonicity scales with E<sub>C</sub>, typically -E<sub>C</sub> to -E<sub>C</sub>/2
          </div>
        </div>
      </div>
    );
  };
  
  // Render state evolution chart
  const renderStateEvolution = () => {
    if (stateHistory.length <= 1) {
      return null;
    }
    
    return (
      <div className="mt-8 space-y-4">
        <h4 className="text-lg font-medium text-gray-900">Qubit State Evolution</h4>
        <div className="h-64 bg-white rounded-xl border border-gray-200 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stateHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Time Steps', position: 'bottom' }}
                tick={{ fill: '#6b7280' }}
              />
              <YAxis 
                domain={[0, 1]} 
                label={{ value: 'Probability', angle: -90, position: 'left' }}
                tick={{ fill: '#6b7280' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="prob0" 
                stroke="#22c55e" 
                name="|0⟩"
                strokeWidth={2}
                dot={{ fill: '#22c55e' }}
              />
              <Line 
                type="monotone" 
                dataKey="prob1" 
                stroke="#ef4444" 
                name="|1⟩"
                strokeWidth={2}
                dot={{ fill: '#ef4444' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // Render Bloch sphere for qubit
  const renderBlochSphere = () => {
    if (currentStep !== 'qubitInitialization' && 
        currentStep !== 'controlPulses' && 
        currentStep !== 'singleQubitGates' && 
        currentStep !== 'decoherence' && 
        currentStep !== 'measurement') {
      return null;
    }
    
    return (
      <div className="mt-8 space-y-4">
        <h4 className="text-lg font-medium text-gray-900">Bloch Sphere Representation</h4>
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="h-64">
            <Bloch3D state={qubitState} previousState={null} />
          </div>
          <div className="text-center text-sm text-gray-500 mt-2">
            Bloch sphere visualization of the transmon qubit state
          </div>
        </div>
      </div>
    );
  };
  
  // Render measurement results
  const renderMeasurementResults = () => {
    if (currentStep !== 'measurement' || measurementResult === null) {
      return null;
    }
    
    return (
      <div className="mt-6 p-4 bg-green-50 rounded-lg border">
        <h4 className="text-lg font-medium text-green-800 mb-2">Measurement Result</h4>
        
        <div className="bg-white p-6 rounded-lg text-center mb-4">
          <span className="text-2xl font-mono font-bold">
            |{measurementResult}⟩
          </span>
          <div className="mt-2 text-sm text-gray-600">
            {measurementResult === 0 
              ? 'Ground state detected' 
              : 'Excited state detected'}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h5 className="font-medium text-blue-800 mb-2">Transmon Readout</h5>
            <p className="text-sm text-blue-700">
              Transmon qubit state readout uses a technique called dispersive readout:
            </p>
            <ul className="list-disc list-inside text-sm text-blue-700 mt-2 space-y-1">
              <li>The qubit is coupled to a readout resonator</li>
              <li>The resonator frequency shifts depending on the qubit state</li>
              <li>A probe signal acquires a state-dependent phase shift</li>
              <li>Signal processing converts this to a binary result: |0⟩ or |1⟩</li>
            </ul>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <h5 className="font-medium text-purple-800 mb-2">Measurement Fidelity</h5>
            <p className="text-sm text-purple-700">
              In real devices, measurement has finite fidelity:
            </p>
            <ul className="list-disc list-inside text-sm text-purple-700 mt-2 space-y-1">
              <li>Single-shot fidelity: ~98-99% in modern transmons</li>
              <li>Limited by qubit relaxation during measurement</li>
              <li>Improved by quantum-limited amplifiers</li>
              <li>Multiple measurements used for higher confidence</li>
            </ul>
          </div>
        </div>
        
        <p className="text-sm text-green-700">
          The measurement process is a critical part of quantum computing, allowing us to extract classical information from quantum systems. In practice, transmon readout continues to improve with advances in quantum-limited amplification and signal processing techniques.
        </p>
      </div>
    );
  };

  // Render decoherence information
  const renderDecoherenceInfo = () => {
    if (currentStep !== 'decoherence') {
      return null;
    }
    
    return (
      <div className="mt-6 p-4 bg-amber-50 rounded-lg border">
        <h4 className="text-lg font-medium text-amber-800 mb-2">Decoherence Effects</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-white p-3 rounded-lg">
            <h5 className="font-medium text-amber-700">T<sub>1</sub>: Energy Relaxation</h5>
            <div className="flex justify-between items-center mt-1">
              <span className="text-sm text-gray-600">Relaxation Time:</span>
              <span className="font-mono text-amber-600">{parameters.relaxationTime} μs</span>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              T<sub>1</sub> characterizes how quickly a qubit in the |1⟩ state decays to the ground state |0⟩ due to energy loss to the environment.
            </p>
          </div>
          
          <div className="bg-white p-3 rounded-lg">
            <h5 className="font-medium text-amber-700">T<sub>2</sub>: Dephasing</h5>
            <div className="flex justify-between items-center mt-1">
              <span className="text-sm text-gray-600">Dephasing Time:</span>
              <span className="font-mono text-amber-600">{parameters.dephaseTime} μs</span>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              T<sub>2</sub> characterizes how quickly a superposition loses its phase coherence due to random fluctuations in the qubit frequency.
            </p>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg mt-4">
          <h5 className="font-medium text-gray-700 mb-2">Decoherence Sources in Transmon Qubits</h5>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Relaxation (T<sub>1</sub>):</strong> Dielectric loss, quasiparticle tunneling, Purcell effect</p>
            <p><strong>Dephasing (T<sub>2</sub>):</strong> Flux noise, charge noise, photon number fluctuations</p>
            <p><strong>Key relationship:</strong> T<sub>2</sub> ≤ 2T<sub>1</sub> (pure dephasing contributes additional decay)</p>
          </div>
          
          <div className="mt-3 bg-blue-50 p-3 rounded-lg">
            <h6 className="text-sm font-medium text-blue-700">Transmon Design Advantage:</h6>
            <p className="text-sm text-blue-600 mt-1">
              The transmon's large E<sub>J</sub>/E<sub>C</sub> ratio (typically &gt;50) makes it much less sensitive to charge noise compared to earlier superconducting qubits, improving coherence times significantly.
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-8">
            <h2 className="text-2xl font-bold text-white text-center">
              Transmon Qubit Quantum Simulation
            </h2>
            <p className="mt-2 text-blue-100 text-center">
              A step-by-step demonstration of superconducting transmon qubit physics and operations
            </p>
          </div>

          <div className="p-6 space-y-8">
            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Controls and Steps */}
              <div className="lg:col-span-3 space-y-8">
                {renderStepControls()}
                {renderStepsList()}
              </div>

              {/* Center Column: Main Visualization */}
              <div className="lg:col-span-6 space-y-8">
                {renderDeviceVisualization()}
                
                {/* Conditionally show gate controls */}
                {renderGateControls()}
                
                {/* Conditionally show decoherence info */}
                {renderDecoherenceInfo()}
                
                {/* Conditionally show measurement results */}
                {renderMeasurementResults()}
                
                {/* Show state evolution if we have a history */}
                {renderStateEvolution()}
              </div>
              
              {/* Right Column: Parameters and Additional Visualizations */}
              <div className="lg:col-span-3 space-y-8">
                {renderParameterControls()}
                
                {/* Conditionally show energy spectrum */}
                {renderEnergySpectrum()}
                
                {/* Conditionally show Bloch sphere */}
                {renderBlochSphere()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransmonQuantumSimulation;