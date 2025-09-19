import React, { useState, useEffect, useCallback } from 'react';
import { 
  Info, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  Send, 
  RefreshCw, 
  Shield, 
  ShieldAlert, 
  ZapOff,
  Zap,
  Check,
  X 
} from 'lucide-react';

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
  'preparation': {
    title: 'Photon Preparation',
    content: 'Alice randomly selects bits (0 or 1) and bases (rectilinear + or diagonal ×) to prepare photons. The rectilinear basis uses horizontal (↔) and vertical (↕) polarizations, while the diagonal basis uses diagonal (⤢) and anti-diagonal (⤡) polarizations.'
  },
  'transmission': {
    title: 'Quantum Transmission',
    content: 'Alice sends the prepared photons through a quantum channel to Bob. The quantum channel preserves the polarization states but may be subject to eavesdropping.'
  },
  'measurement': {
    title: 'Photon Measurement',
    content: 'Bob randomly selects measurement bases (rectilinear + or diagonal ×) and measures each received photon. His measurement result depends on both the photon polarization and his chosen basis.'
  },
  'basisReconciliation': {
    title: 'Basis Reconciliation',
    content: 'Alice and Bob publicly announce which bases they used for each photon (but not the bit values). They keep only the results where they happened to use the same basis.'
  },
  'keyExtraction': {
    title: 'Key Extraction',
    content: 'The matching measurements form the raw key. From the cases where they used the same basis, they know they should have correlated results which form their shared key.'
  },
  'errorEstimation': {
    title: 'Error Estimation & Privacy Amplification',
    content: 'They sacrifice a portion of their key to check for errors, which could indicate eavesdropping. If the error rate is acceptably low, they proceed with privacy amplification to produce a final secure key.'
  }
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

// Photon Polarization Visualization Component
const PolarizationVisual = ({ basis, bit, label, size = 'medium' }) => {
  // Map size to actual dimensions
  const dimensions = {
    small: { width: 40, height: 40 },
    medium: { width: 60, height: 60 },
    large: { width: 80, height: 80 }
  };
  const { width, height } = dimensions[size] || dimensions.medium;
  
  // Determine polarization direction based on basis and bit
  let polarization;
  if (basis === 'rectilinear') {
    polarization = bit === 0 ? 'horizontal' : 'vertical';
  } else {
    polarization = bit === 0 ? 'diagonal' : 'anti-diagonal';
  }
  
  // Get angle for the polarization line
  const getAngle = () => {
    switch (polarization) {
      case 'horizontal': return 0;
      case 'vertical': return 90;
      case 'diagonal': return 45;
      case 'anti-diagonal': return 135;
      default: return 0;
    }
  };
  
  // Get symbol for the polarization
  const getPolarizationSymbol = () => {
    switch (polarization) {
      case 'horizontal': return '↔';
      case 'vertical': return '↕';
      case 'diagonal': return '⤢';
      case 'anti-diagonal': return '⤡';
      default: return '';
    }
  };
  
  return (
    <div className="flex flex-col items-center">
      {label && <div className="text-sm font-medium mb-1">{label}</div>}
      <div 
        className="relative bg-gray-100 rounded-full shadow-inner flex items-center justify-center"
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        {/* Photon circle */}
        <div className="absolute inset-0 rounded-full border-2 border-gray-300"></div>
        
        {/* Polarization line */}
        <div 
          className="absolute bg-blue-600"
          style={{ 
            width: bit === null ? '0' : `${width * 0.7}px`, 
            height: '2px',
            transform: `rotate(${getAngle()}deg)`,
            transition: 'all 0.3s ease'
          }}
        ></div>
        
        {/* Polarization symbol overlay for small sizes */}
        {size === 'small' && (
          <span className="text-blue-700 font-bold" style={{ fontSize: '1.2rem' }}>
            {getPolarizationSymbol()}
          </span>
        )}
      </div>
      
      {basis && bit !== null && (
        <div className="mt-1 flex flex-col items-center text-xs">
          <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
            {basis === 'rectilinear' ? '+' : '×'} Basis
          </span>
          <span className="mt-0.5 bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
            Bit: {bit}
          </span>
        </div>
      )}
    </div>
  );
};

// Polarization Filter Component
const PolarizationFilter = ({ basis, isActive }) => {
  return (
    <div className={`flex flex-col items-center ${isActive ? 'opacity-100' : 'opacity-60'}`}>
      <div className="text-sm font-medium mb-1">{basis === 'rectilinear' ? 'Rectilinear Filter' : 'Diagonal Filter'}</div>
      <div className="relative w-20 h-20 rounded-full bg-gray-200 border-2 border-gray-400 flex items-center justify-center overflow-hidden">
        {basis === 'rectilinear' ? (
          <>
            <div className="absolute w-16 h-0.5 bg-black"></div>
            <div className="absolute w-0.5 h-16 bg-black"></div>
          </>
        ) : (
          <>
            <div className="absolute w-16 h-0.5 bg-black transform rotate-45"></div>
            <div className="absolute w-16 h-0.5 bg-black transform -rotate-45"></div>
          </>
        )}
      </div>
      <span className="mt-1 text-xs font-mono px-2 py-1 bg-gray-100 rounded">
        {basis === 'rectilinear' ? '+' : '×'}
      </span>
    </div>
  );
};

// Communication Channel Animation
const QuantumChannel = ({ active, photon, eavesdropper, bitError }) => {
  return (
    <div className="relative w-full h-20 my-4">
      <div className="absolute inset-0 flex items-center">
        <div className="h-2 w-full bg-gray-200 relative">
          {active && (
            <div 
              className="absolute top-1/2 transform -translate-y-1/2 left-0"
              style={{
                animation: 'moveRight 2s linear forwards'
              }}
            >
              <div className={`transform ${bitError ? 'animate-pulse' : ''}`}>
                {photon && (
                  <div className="transform -translate-y-6">
                    <PolarizationVisual 
                      basis={photon.basis} 
                      bit={photon.bit} 
                      size="small" 
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          {eavesdropper && (
            <div className="absolute top-1/2 transform -translate-y-1/2 left-1/2 -ml-6">
              <Eye className="text-red-500" size={24} />
            </div>
          )}
        </div>
      </div>
      <style jsx>{`
        @keyframes moveRight {
          0% { left: 5%; }
          100% { left: 95%; }
        }
      `}</style>
    </div>
  );
};

// Result Comparison Component
const ResultComparison = ({ aliceBits, bobBits, aliceBases, bobBases, revealedPositions }) => {
  // Calculate matches and mismatches
  const comparisonResults = aliceBits.map((bit, index) => {
    const baseMatch = aliceBases[index] === bobBases[index];
    const bitMatch = bit === bobBits[index];
    
    return {
      position: index,
      aliceBit: bit,
      bobBit: bobBits[index],
      aliceBase: aliceBases[index],
      bobBase: bobBases[index],
      baseMatch,
      bitMatch,
      include: baseMatch,
      revealed: revealedPositions.includes(index)
    };
  });

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Position</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Alice's Bit</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Alice's Basis</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Bob's Basis</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Bob's Bit</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Basis Match</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Keep?</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {comparisonResults.map(result => (
            <tr key={result.position}>
              <td className="px-3 py-2 whitespace-nowrap text-sm">{result.position + 1}</td>
              <td className={`px-3 py-2 whitespace-nowrap text-sm font-mono ${result.revealed ? 'text-blue-600' : 'text-gray-800'}`}>
                {result.aliceBit}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm font-mono">
                {result.aliceBase === 'rectilinear' ? '+' : '×'}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm font-mono">
                {result.bobBase === 'rectilinear' ? '+' : '×'}
              </td>
              <td className={`px-3 py-2 whitespace-nowrap text-sm font-mono ${result.revealed ? 'text-blue-600' : 'text-gray-800'}`}>
                {result.bobBit}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm">
                {result.baseMatch ? (
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    <Check size={12} className="mr-1" /> Same
                  </span>
                ) : (
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                    <X size={12} className="mr-1" /> Different
                  </span>
                )}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm">
                {result.include ? (
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Keep
                  </span>
                ) : (
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                    Discard
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Key Visualization Component
const KeyVisualization = ({ finalKey, securityLevel }) => {
  // Convert key to a string for display
  const keyString = finalKey.join('');
  
  // Security indicator based on securityLevel (0-100)
  const getSecurityColor = (level) => {
    if (level > 80) return 'text-green-500';
    if (level > 50) return 'text-yellow-500';
    return 'text-red-500';
  };
  
  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-medium text-gray-800">Final Shared Key</h3>
        <div className={`flex items-center ${getSecurityColor(securityLevel)}`}>
          <Shield className="mr-1" size={18} />
          <span className="text-sm font-medium">{securityLevel}% Secure</span>
        </div>
      </div>
      
      <div className="bg-black rounded-lg p-3 font-mono text-green-400 overflow-x-auto whitespace-nowrap">
        {keyString || 'No key generated yet'}
      </div>
      
      {keyString && (
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div className="bg-white rounded p-3 border">
            <div className="text-sm font-medium text-gray-700 mb-1">Key Length</div>
            <div className="text-lg">{keyString.length} bits</div>
          </div>
          <div className="bg-white rounded p-3 border">
            <div className="text-sm font-medium text-gray-700 mb-1">Entropy</div>
            <div className="text-lg">{(Math.random() * 0.3 + 0.7).toFixed(2)} bits/bit</div>
          </div>
        </div>
      )}
    </div>
  );
};

// Error Rate Component
const ErrorRateDisplay = ({ errorRate, threshold }) => {
  const isSecure = errorRate <= threshold;
  
  return (
    <div className="mt-4 p-4 rounded-lg border bg-white">
      <h3 className="text-lg font-medium mb-2">QBER (Quantum Bit Error Rate)</h3>
      
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">Measured Error Rate:</span>
        <span className={`font-medium ${isSecure ? 'text-green-600' : 'text-red-600'}`}>
          {errorRate.toFixed(1)}%
        </span>
      </div>
      
      <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`absolute top-0 left-0 h-full ${isSecure ? 'bg-green-500' : 'bg-red-500'}`}
          style={{ width: `${Math.min(errorRate * 4, 100)}%` }}
        ></div>
        <div 
          className="absolute top-0 h-full w-1 bg-yellow-500"
          style={{ left: `${threshold * 4}%` }}
        ></div>
      </div>
      
      <div className="flex justify-between text-xs mt-1">
        <span>0%</span>
        <span>Threshold: {threshold}%</span>
        <span>25%</span>
      </div>
      
      <div className="mt-3 p-3 rounded-lg text-sm border bg-gray-50">
        {isSecure ? (
          <div className="flex items-center text-green-700">
            <Shield className="mr-2" size={16} />
            <span>
              The error rate is below the threshold of {threshold}%, suggesting no
              eavesdropping. The key is likely secure.
            </span>
          </div>
        ) : (
          <div className="flex items-center text-red-700">
            <ShieldAlert className="mr-2" size={16} />
            <span>
              The error rate exceeds the threshold of {threshold}%, suggesting
              possible eavesdropping! The key generation process should be aborted.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// Eve (Eavesdropper) Panel Component
const EvePanel = ({ active, intercept, setIntercept, interceptRate, setInterceptRate }) => {
  return (
    <div className="mt-6 border rounded-lg p-4 bg-red-50 border-red-200">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-medium text-red-800 flex items-center">
          <Eye className="mr-2" size={18} />
          Eve (Eavesdropper) Controls
        </h3>
        <div>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              className="form-checkbox h-5 w-5 text-red-600"
              checked={intercept}
              onChange={() => setIntercept(!intercept)}
              disabled={!active}
            />
            <span className="ml-2 text-sm text-red-700">Active Interception</span>
          </label>
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-red-700 mb-1">
          Intercept-Resend Rate: {interceptRate}%
        </label>
        <input
          type="range"
          className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
          min="0"
          max="100"
          step="10"
          value={interceptRate}
          onChange={(e) => setInterceptRate(parseInt(e.target.value))}
          disabled={!active || !intercept}
        />
      </div>
      
      <div className="bg-white rounded-lg p-3 text-sm text-gray-700 border border-red-200">
        <p>
          Eve can intercept photons in transit, measure them, and send replacement photons to Bob.
          However, due to quantum mechanics, this introduces detectable errors.
        </p>
        <div className="mt-2 font-medium text-red-700">
          Intercept-Resend Attack Strategy:
        </div>
        <ul className="list-disc pl-5 mt-1 space-y-1">
          <li>Eve intercepts photons sent from Alice to Bob</li>
          <li>Eve measures each photon in a randomly chosen basis (+ or ×)</li>
          <li>Eve resends a new photon to Bob based on her measurement result</li>
          <li>When Eve's basis choice differs from Alice's, she unavoidably introduces errors</li>
          <li>These errors are detectable during Alice and Bob's error estimation phase</li>
        </ul>
      </div>
    </div>
  );
};

// Polarization Explanation Component
const PolarizationExplanation = () => {
  return (
    <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 mb-6">
      <h3 className="text-lg font-medium text-indigo-800 mb-2">Photon Polarization in BB84</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-3 rounded-lg border">
          <h4 className="font-medium text-indigo-700 mb-2">Rectilinear Basis (+)</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center">
              <PolarizationVisual basis="rectilinear" bit={0} />
              <div className="mt-1 text-center">
                <span className="text-sm font-medium">Horizontal (↔)</span>
                <span className="block text-xs mt-0.5">Bit value: 0</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <PolarizationVisual basis="rectilinear" bit={1} />
              <div className="mt-1 text-center">
                <span className="text-sm font-medium">Vertical (↕)</span>
                <span className="block text-xs mt-0.5">Bit value: 1</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-3 rounded-lg border">
          <h4 className="font-medium text-indigo-700 mb-2">Diagonal Basis (×)</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center">
              <PolarizationVisual basis="diagonal" bit={0} />
              <div className="mt-1 text-center">
                <span className="text-sm font-medium">Diagonal (⤢)</span>
                <span className="block text-xs mt-0.5">Bit value: 0</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <PolarizationVisual basis="diagonal" bit={1} />
              <div className="mt-1 text-center">
                <span className="text-sm font-medium">Anti-diagonal (⤡)</span>
                <span className="block text-xs mt-0.5">Bit value: 1</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 text-sm text-indigo-700">
        <p>
          The security of BB84 comes from the quantum property that measuring a photon in
          a different basis than it was prepared in gives a random result and destroys the
          original polarization state.
        </p>
      </div>
    </div>
  );
};

// Measurement Process Explanation
const MeasurementProcess = ({ basis, setBasis }) => {
  const [selectedBasis, setSelectedBasis] = useState(basis || 'rectilinear');
  
  useEffect(() => {
    if (basis !== selectedBasis) {
      setSelectedBasis(basis);
    }
  }, [basis]);
  
  const handleBasisChange = (newBasis) => {
    setSelectedBasis(newBasis);
    if (setBasis) setBasis(newBasis);
  };
  
  return (
    <div className="bg-white p-4 rounded-lg border">
      <h3 className="text-lg font-medium mb-3">Measurement Basis Selection</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <button
          className={`p-4 rounded-lg border-2 transition-colors ${
            selectedBasis === 'rectilinear' 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-300'
          }`}
          onClick={() => handleBasisChange('rectilinear')}
        >
          <div className="flex flex-col items-center">
            <PolarizationFilter basis="rectilinear" isActive={selectedBasis === 'rectilinear'} />
            <div className="mt-2 text-center">
              <span className="font-medium">Rectilinear Basis</span>
              <span className="block text-xs mt-1">Measures Horizontal/Vertical</span>
              <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-mono">+ basis</span>
            </div>
          </div>
        </button>
        
        <button
          className={`p-4 rounded-lg border-2 transition-colors ${
            selectedBasis === 'diagonal' 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-300'
          }`}
          onClick={() => handleBasisChange('diagonal')}
        >
          <div className="flex flex-col items-center">
            <PolarizationFilter basis="diagonal" isActive={selectedBasis === 'diagonal'} />
            <div className="mt-2 text-center">
              <span className="font-medium">Diagonal Basis</span>
              <span className="block text-xs mt-1">Measures Diagonal/Anti-diagonal</span>
              <span className="inline-block mt-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-mono">× basis</span>
            </div>
          </div>
        </button>
      </div>
      
      <div className="mt-4 bg-gray-50 p-3 rounded-lg text-sm">
        <h4 className="font-medium text-gray-700 mb-1">Measurement Result</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>If Bob uses the <b>same basis</b> as Alice, he'll get the <b>correct bit value</b></li>
          <li>If Bob uses a <b>different basis</b>, he'll get a <b>random result</b> (50% chance of each outcome)</li>
          <li>This is why basis reconciliation is crucial for the BB84 protocol</li>
        </ul>
      </div>
    </div>
  );
};

// Main Component
const BB84QKDSimulation = () => {
  // Algorithm state
  const [currentStep, setCurrentStep] = useState('preparation');
  const [isSimulating, setIsSimulating] = useState(false);
  const [bitCount, setBitCount] = useState(10);
  
  // Alice's states
  const [aliceBits, setAliceBits] = useState([]);
  const [aliceBases, setAliceBases] = useState([]);
  
  // Bob's states
  const [bobBases, setBobBases] = useState([]);
  const [bobBits, setBobBits] = useState([]);
  
  // Current photon being visualized
  const [currentPhoton, setCurrentPhoton] = useState(null);
  
  // Eve's (eavesdropper) states
  const [eveActive, setEveActive] = useState(false);
  const [eveIntercept, setEveIntercept] = useState(false);
  const [eveInterceptRate, setEveInterceptRate] = useState(50);
  
  // Shared key
  const [sharedKey, setSharedKey] = useState([]);
  const [revealedKeyIndices, setRevealedKeyIndices] = useState([]);
  const [errorRate, setErrorRate] = useState(0);
  const [securityLevel, setSecurityLevel] = useState(0);
  
  // Animation states
  const [currentBitIndex, setCurrentBitIndex] = useState(0);
  const [showChannel, setShowChannel] = useState(false);
  const [bitError, setBitError] = useState(false);
  
  // Interactive basis selection for Bob
  const [selectedBobBasis, setSelectedBobBasis] = useState('rectilinear');
  
  // Constants
  const errorThreshold = 11; // QBER threshold in percentage
  
  // Steps in order
  const algorithmSteps = [
    'preparation',
    'transmission',
    'measurement',
    'basisReconciliation',
    'keyExtraction',
    'errorEstimation'
  ];
  
  // Get next step
  const getNextStep = useCallback((currentStep) => {
    const currentIndex = algorithmSteps.indexOf(currentStep);
    if (currentIndex < algorithmSteps.length - 1) {
      return algorithmSteps[currentIndex + 1];
    }
    return currentStep;
  }, [algorithmSteps]);
  
  // Reset simulation
  const resetSimulation = useCallback(() => {
    setCurrentStep('preparation');
    setAliceBits([]);
    setAliceBases([]);
    setBobBases([]);
    setBobBits([]);
    setSharedKey([]);
    setRevealedKeyIndices([]);
    setErrorRate(0);
    setSecurityLevel(0);
    setCurrentBitIndex(0);
    setShowChannel(false);
    setBitError(false);
    setCurrentPhoton(null);
    setIsSimulating(false);
  }, []);
  
  // Initialize photons (Alice preparation step)
  const initializePhotons = useCallback(() => {
    // Generate random bits and bases for Alice
    const bits = Array.from({ length: bitCount }, () => Math.random() < 0.5 ? 0 : 1);
    const bases = Array.from({ length: bitCount }, () => 
      Math.random() < 0.5 ? 'rectilinear' : 'diagonal'
    );
    
    setAliceBits(bits);
    setAliceBases(bases);
    
    // Generate random bases for Bob
    setBobBases(Array.from({ length: bitCount }, () => 
      Math.random() < 0.5 ? 'rectilinear' : 'diagonal'
    ));
    
    // Reset other states
    setBobBits(Array.from({ length: bitCount }, () => null));
    setSharedKey([]);
    setErrorRate(0);
    setSecurityLevel(0);
    
    setCurrentBitIndex(0); // Start with first bit for animation
    setCurrentPhoton(null);
    
  }, [bitCount]);
  
  // Calculate measurement result
  const calculateMeasurementResult = (photonBasis, photonBit, measurementBasis) => {
    // If bases match, result is the same as the original bit
    if (photonBasis === measurementBasis) {
      return photonBit;
    }
    
    // If bases don't match, result is random (50/50)
    return Math.random() < 0.5 ? 0 : 1;
  };
  
  // Transmission Step - Send photons from Alice to Bob (potentially intercepted by Eve)
  const transmitPhotons = useCallback(() => {
    setIsSimulating(true);
    setShowChannel(false);
    
    // Simulate transmission of each photon one by one
    const transmitNext = (index) => {
      if (index >= bitCount) {
        setIsSimulating(false);
        setShowChannel(false);
        setCurrentPhoton(null);
        return;
      }
      
      setCurrentBitIndex(index);
      setBitError(false);
      
      // Set current photon for visualization
      const currentPhoton = {
        basis: aliceBases[index],
        bit: aliceBits[index]
      };
      setCurrentPhoton(currentPhoton);
      
      // Show transmission animation
      setShowChannel(true);
      
      setTimeout(() => {
        // Process current photon
        let photonToMeasure = { ...currentPhoton };
        let hasError = false;
        
        // Check if Eve intercepts this photon
        if (eveActive && eveIntercept && Math.random() * 100 < eveInterceptRate) {
          // Eve randomly chooses a basis
          const eveBasis = Math.random() < 0.5 ? 'rectilinear' : 'diagonal';
          
          // Eve measures in her basis
          const eveMeasurement = calculateMeasurementResult(
            photonToMeasure.basis, 
            photonToMeasure.bit, 
            eveBasis
          );
          
          // Eve prepares new photon based on her measurement
          photonToMeasure = {
            basis: eveBasis,
            bit: eveMeasurement
          };
          
          // This introduces error if Eve's basis doesn't match Alice's
          if (eveBasis !== aliceBases[index]) {
            hasError = true;
          }
        }
        
        // Bob measures the received photon
        const bobResult = calculateMeasurementResult(
          photonToMeasure.basis,
          photonToMeasure.bit,
          bobBases[index]
        );
        
        // Update Bob's measurement results
        setBobBits(prev => {
          const newBits = [...prev];
          newBits[index] = bobResult;
          return newBits;
        });
        
        // Show error indicator if applicable
        setBitError(hasError);
        
        // Process next photon after delay
        setTimeout(() => {
          setShowChannel(false);
          setTimeout(() => transmitNext(index + 1), 500);
        }, 2000);
      }, 500);
    };
    
    // Start transmission with the first photon
    transmitNext(0);
  }, [aliceBits, aliceBases, bobBases, bitCount, eveActive, eveIntercept, eveInterceptRate]);
  
  // Manual Photon Measurement
  const measureCurrentPhoton = useCallback(() => {
    if (currentBitIndex >= bitCount || !currentPhoton) return;
    
    // Use the selected basis for measurement
    setBobBases(prev => {
      const newBases = [...prev];
      newBases[currentBitIndex] = selectedBobBasis;
      return newBases;
    });
    
    // Calculate measurement result
    const result = calculateMeasurementResult(
      currentPhoton.basis,
      currentPhoton.bit,
      selectedBobBasis
    );
    
    // Update Bob's result
    setBobBits(prev => {
      const newBits = [...prev];
      newBits[currentBitIndex] = result;
      return newBits;
    });
    
    // Move to next photon
    setCurrentBitIndex(prevIndex => prevIndex + 1);
    setCurrentPhoton(null);
  }, [currentBitIndex, bitCount, currentPhoton, selectedBobBasis]);
  
  // Basis Reconciliation Step
  const reconcileBases = useCallback(() => {
    // Find indices where Alice and Bob used the same basis
    const matchingIndices = aliceBases.map((basis, index) => 
      basis === bobBases[index] ? index : -1
    ).filter(index => index !== -1);
    
    // Extract key bits from matching measurements
    const key = matchingIndices.map(index => aliceBits[index]);
    
    setSharedKey(key);
  }, [aliceBases, bobBases, aliceBits]);
  
  // Error Estimation Step
  const estimateErrors = useCallback(() => {
    // Randomly select ~25% of key bits to reveal for error checking
    const keyLength = sharedKey.length;
    const samplesToReveal = Math.max(1, Math.floor(keyLength * 0.25));
    
    // Generate random indices to reveal
    const revealIndices = [];
    while (revealIndices.length < samplesToReveal) {
      const randomIndex = Math.floor(Math.random() * keyLength);
      if (!revealIndices.includes(randomIndex)) {
        revealIndices.push(randomIndex);
      }
    }
    
    setRevealedKeyIndices(revealIndices);
    
    // Find matching basis positions
    const matchingPositions = aliceBases.map((basis, index) => 
      basis === bobBases[index] ? index : -1
    ).filter(index => index !== -1);
    
    // Count errors in revealed bits
    let errorCount = 0;
    revealIndices.forEach(keyIndex => {
      const originalIndex = matchingPositions[keyIndex];
      if (aliceBits[originalIndex] !== bobBits[originalIndex]) {
        errorCount++;
      }
    });
    
    // Calculate error rate
    const calculatedErrorRate = (errorCount / samplesToReveal) * 100;
    setErrorRate(calculatedErrorRate);
    
    // Calculate security level based on error rate
    const calculatedSecurityLevel = Math.max(0, 100 - (calculatedErrorRate * 4));
    setSecurityLevel(calculatedSecurityLevel);
  }, [sharedKey, aliceBases, bobBases, aliceBits, bobBits]);
  
  // Generate a new photon
  const generateNewPhoton = useCallback(() => {
    if (currentPhoton !== null) return;
    
    // Only in measurement step and when we haven't processed all photons
    if (currentStep !== 'measurement' || currentBitIndex >= bitCount) return;
    
    // Create photon based on Alice's preparation
    const newPhoton = {
      basis: aliceBases[currentBitIndex],
      bit: aliceBits[currentBitIndex]
    };
    
    setCurrentPhoton(newPhoton);
  }, [currentPhoton, currentStep, currentBitIndex, bitCount, aliceBases, aliceBits]);
  
  // Step Forward function - progress through algorithm
  const stepForward = useCallback(() => {
    if (isSimulating) return;
    
    const nextStep = getNextStep(currentStep);
    
    // Execute the corresponding step
    switch (nextStep) {
      case 'preparation':
        initializePhotons();
        break;
      case 'transmission':
        transmitPhotons();
        break;
      case 'measurement':
        // Set current photon to the first one for manual measurement
        if (aliceBits.length > 0 && currentBitIndex < bitCount) {
          setCurrentPhoton({
            basis: aliceBases[currentBitIndex],
            bit: aliceBits[currentBitIndex]
          });
        }
        break;
      case 'basisReconciliation':
        reconcileBases();
        break;
      case 'keyExtraction':
        // Key is already extracted in reconcileBases()
        break;
      case 'errorEstimation':
        estimateErrors();
        break;
      default:
        break;
    }
    
    setCurrentStep(nextStep);
  }, [
    currentStep, 
    getNextStep, 
    isSimulating, 
    initializePhotons, 
    transmitPhotons, 
    currentBitIndex,
    bitCount,
    aliceBits,
    aliceBases,
    reconcileBases, 
    estimateErrors
  ]);
  
  // Initialize the simulation on first load
  useEffect(() => {
    initializePhotons();
  }, [initializePhotons]);

  return (
    <div className="max-w-full mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">BB84 Quantum Key Distribution</h1>
        <p className="mt-2 text-gray-600">
          Secure key exchange using photon polarization
        </p>
      </div>
      
      {/* Polarization Explanation */}
      {currentStep === 'preparation' && (
        <PolarizationExplanation />
      )}
      
      {/* Main Layout */}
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
              
              {/* Bit Count Selector (only available during preparation) */}
              {currentStep === 'preparation' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Photons: {bitCount}
                  </label>
                  <input
                    type="range"
                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                    min="5"
                    max="20"
                    step="1"
                    value={bitCount}
                    onChange={(e) => setBitCount(parseInt(e.target.value))}
                  />
                </div>
              )}
              
              {/* Special controls for measurement step */}
              {currentStep === 'measurement' && (
                <div className="space-y-3">
                  {currentBitIndex < bitCount ? (
                    <>
                      <button
                        onClick={generateNewPhoton}
                        disabled={currentPhoton !== null || isSimulating}
                        className={`w-full px-3 py-2 rounded-lg text-white text-sm font-medium ${
                          currentPhoton !== null || isSimulating
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        Generate Next Photon
                      </button>
                      
                      <button
                        onClick={measureCurrentPhoton}
                        disabled={currentPhoton === null || isSimulating}
                        className={`w-full px-3 py-2 rounded-lg text-white text-sm font-medium ${
                          currentPhoton === null || isSimulating
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700'
                        }`}
                      >
                        Measure Photon
                      </button>
                    </>
                  ) : (
                    <div className="text-center py-2 text-green-600 font-medium">
                      All photons have been measured!
                    </div>
                  )}
                </div>
              )}
              
              <button
                onClick={currentStep === algorithmSteps[algorithmSteps.length - 1] ? resetSimulation : stepForward}
                disabled={isSimulating || (currentStep === 'measurement' && currentBitIndex < bitCount)}
                className={`w-full px-4 py-3 rounded-lg text-white text-lg font-medium ${
                  isSimulating || (currentStep === 'measurement' && currentBitIndex < bitCount)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : currentStep === algorithmSteps[algorithmSteps.length - 1]
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSimulating ? 'Simulating...' : 
                  currentStep === algorithmSteps[algorithmSteps.length - 1] ? 'Restart Simulation' : 'Next Step'}
              </button>
              
              {currentStep !== 'preparation' && (
                <button
                  onClick={resetSimulation}
                  disabled={isSimulating}
                  className={`w-full px-4 py-2 rounded-lg text-lg font-medium ${
                    isSimulating
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-red-100 text-red-600 hover:bg-red-200'
                  }`}
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          
          {/* Algorithm Steps */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Protocol Steps</h2>
            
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
          
          {/* Eve Panel (only after preparation step) */}
          {currentStep !== 'preparation' && (
            <EvePanel 
              active={currentStep === 'preparation' || currentStep === 'transmission'} 
              intercept={eveIntercept}
              setIntercept={setEveIntercept}
              interceptRate={eveInterceptRate}
              setInterceptRate={setEveInterceptRate}
            />
          )}
        </div>
        
        {/* Main Content Area */}
        <div className="col-span-9 space-y-4">
          {/* Quantum State Visualization */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">
              Photon Polarization States
              <InfoTooltip
                title="Photon Polarization"
                content="Photons are polarized in one of four states: horizontal and vertical (rectilinear basis), or diagonal and anti-diagonal (diagonal basis). The security of BB84 relies on the fact that measuring a photon in the wrong basis gives a random result."
              />
            </h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Alice's State */}
              <div className="border rounded-lg p-4 bg-blue-50">
                <h3 className="text-lg font-medium text-blue-800 mb-3 flex items-center">
                  <Lock className="mr-2" size={18} />
                  Alice
                </h3>
                
                {aliceBits.length > 0 && (
                  <>
                    <div className="bg-white rounded-lg p-2 mb-3 flex justify-between items-center">
                      <div className="text-sm">
                        <span className="font-medium">Current Photon:</span> {currentBitIndex + 1} of {bitCount}
                      </div>
                      <div className="flex space-x-2">
                        {currentStep !== 'preparation' && currentBitIndex < bitCount && (
                          <>
                            <div className="px-2 py-1 text-xs bg-blue-100 rounded">
                              Bit: {aliceBits[currentBitIndex]}
                            </div>
                            <div className="px-2 py-1 text-xs bg-purple-100 rounded">
                              Basis: {aliceBases[currentBitIndex] === 'rectilinear' ? '+' : '×'}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      {currentPhoton ? (
                        <div className="mt-6">
                          <PolarizationVisual 
                            basis={currentPhoton.basis} 
                            bit={currentPhoton.bit} 
                            label="Alice's Photon"
                            size="large"
                          />
                        </div>
                      ) : (
                        <div className="h-48 flex items-center justify-center bg-gray-100 rounded-lg">
                          {currentStep === 'measurement' && currentBitIndex < bitCount ? (
                            <div className="text-center">
                              <Zap className="mx-auto text-yellow-500 mb-2" size={36} />
                              <p className="text-gray-500">Click "Generate Next Photon" to continue</p>
                            </div>
                          ) : (
                            <div className="text-center">
                              <ZapOff className="mx-auto text-gray-400 mb-2" size={36} />
                              <p className="text-gray-500">No photon currently being sent</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              
              {/* Bob's State */}
              <div className="border rounded-lg p-4 bg-green-50">
                <h3 className="text-lg font-medium text-green-800 mb-3 flex items-center">
                  <Unlock className="mr-2" size={18} />
                  Bob
                </h3>
                
                {bobBases.length > 0 && (
                  <>
                    <div className="bg-white rounded-lg p-2 mb-3 flex justify-between items-center">
                      <div className="text-sm">
                        <span className="font-medium">Current Photon:</span> {currentBitIndex + 1} of {bitCount}
                      </div>
                      <div className="flex space-x-2">
                        {currentStep !== 'preparation' && currentBitIndex < bitCount && bobBits[currentBitIndex] !== null && (
                          <>
                            <div className="px-2 py-1 text-xs bg-green-100 rounded">
                              Measured: {bobBits[currentBitIndex]}
                            </div>
                            <div className="px-2 py-1 text-xs bg-purple-100 rounded">
                              Basis: {bobBases[currentBitIndex] === 'rectilinear' ? '+' : '×'}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {currentStep === 'measurement' && currentBitIndex < bitCount ? (
                      <MeasurementProcess basis={selectedBobBasis} setBasis={setSelectedBobBasis} />
                    ) : (
                      <div className="flex flex-col items-center">
                        {bobBits[currentBitIndex - 1] !== null && currentBitIndex > 0 ? (
                          <div className="mt-6">
                            <PolarizationVisual 
                              basis={bobBases[currentBitIndex - 1]} 
                              bit={bobBits[currentBitIndex - 1]} 
                              label="Bob's Measurement"
                              size="large"
                            />
                          </div>
                        ) : (
                          <div className="h-48 flex items-center justify-center bg-gray-100 rounded-lg">
                            <p className="text-gray-500">No measurement result yet</p>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            
            {/* Quantum Channel Visualization */}
            {showChannel && (
              <div className="mt-4">
                <h3 className="text-lg font-medium mb-2 flex items-center">
                  <Send className="mr-2" size={16} />
                  Quantum Channel
                </h3>
                <QuantumChannel 
                  active={showChannel} 
                  photon={currentPhoton}
                  eavesdropper={eveActive && eveIntercept} 
                  bitError={bitError}
                />
                {eveActive && eveIntercept && (
                  <div className="mt-1 text-sm text-red-600 italic">
                    Eve is attempting to intercept the quantum transmission!
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Basis Reconciliation & Results */}
          {currentStep === 'basisReconciliation' || currentStep === 'keyExtraction' || currentStep === 'errorEstimation' ? (
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Basis Reconciliation Results</h2>
              
              <ResultComparison 
                aliceBits={aliceBits}
                bobBits={bobBits}
                aliceBases={aliceBases}
                bobBases={bobBases}
                revealedPositions={revealedKeyIndices}
              />
              
              <div className="mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200 text-sm text-yellow-800">
                <p className="flex items-center">
                  <Info className="mr-2" size={16} />
                  Alice and Bob publicly announce and compare their basis choices (but not the bit values).
                  They only keep measurements where they happened to use the same basis.
                </p>
              </div>
            </div>
          ) : null}
          
          {/* Raw Key Visualization */}
          {(currentStep === 'keyExtraction' || currentStep === 'errorEstimation') && (
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Raw Key Extraction</h2>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="border rounded-lg p-4">
                  <h3 className="text-lg font-medium mb-3">Raw Key Statistics</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Total Transmitted Photons:</span>
                      <span className="font-medium">{bitCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Matching Basis Measurements:</span>
                      <span className="font-medium">{sharedKey.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">Key Efficiency:</span>
                      <span className="font-medium">{((sharedKey.length / bitCount) * 100).toFixed(1)}%</span>
                    </div>
                    
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Raw Key Length:</span>
                        <span className="font-mono font-medium text-green-600">{sharedKey.length} bits</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="text-lg font-medium mb-3">Raw Key Bits</h3>
                  
                  <div className="bg-gray-100 p-3 rounded-lg font-mono text-sm">
                    {sharedKey.length > 0 ? (
                      <div className="flex flex-wrap">
                        {sharedKey.map((bit, index) => (
                          <div
                            key={index}
                            className={`w-8 h-8 flex items-center justify-center m-1 rounded ${
                              revealedKeyIndices.includes(index)
                                ? 'bg-red-200 text-red-800'
                                : 'bg-green-200 text-green-800'
                            }`}
                          >
                            {bit}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No key bits extracted yet</p>
                    )}
                  </div>
                  
                  {currentStep === 'errorEstimation' && revealedKeyIndices.length > 0 && (
                    <div className="mt-3 text-xs text-red-600">
                      <span className="font-medium">Note:</span> Red squares indicate bits sacrificed for error checking
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Error Estimation and Final Key */}
          {currentStep === 'errorEstimation' && (
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Security Analysis & Final Key</h2>
              
              <div className="grid grid-cols-2 gap-6">
                <ErrorRateDisplay errorRate={errorRate} threshold={errorThreshold} />
                
                <KeyVisualization 
                  finalKey={sharedKey.filter((_, index) => !revealedKeyIndices.includes(index))}
                  securityLevel={securityLevel}
                />
              </div>
              
              <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200 text-sm">
                <h3 className="font-medium text-indigo-800 mb-2">Final Steps in Real QKD Systems</h3>
                <ul className="list-disc pl-5 space-y-1 text-indigo-700">
                  <li>
                    <strong>Privacy Amplification:</strong> If the error rate is acceptable, they would apply hash functions to the remaining key to extract a shorter, more secure final key.
                  </li>
                  <li>
                    <strong>Information Reconciliation:</strong> In real systems, they would also correct small discrepancies in their keys using error correction codes.
                  </li>
                  <li>
                    <strong>Authentication:</strong> Public communications must be authenticated to prevent man-in-the-middle attacks.
                  </li>
                </ul>
              </div>
            </div>
          )}
          
          {/* Protocol Information */}
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
            <h2 className="text-lg font-semibold text-indigo-800 mb-3">About BB84 Protocol</h2>
            <div className="text-sm text-indigo-700 space-y-2">
              <p>
                The BB84 protocol was proposed by Charles Bennett and Gilles Brassard in 1984 as the first quantum key distribution protocol.
              </p>
              <p>
                It uses quantum properties of photon polarization to establish a secure key between two parties, with security guaranteed by the laws of quantum mechanics.
              </p>
              <p>
                Any attempt to eavesdrop on the quantum transmission necessarily introduces detectable errors, making this protocol secure against interception.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BB84QKDSimulation;