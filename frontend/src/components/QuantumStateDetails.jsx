import React from 'react';
import calculateQuantumProperties from './calculateQuantumProperties';

const QuantumStateDetails = ({ state }) => {
  const {
    prob0,
    prob1,
    phaseAlpha,
    phaseBeta,
    magAlpha,
    magBeta,
    relativePhase
  } = calculateQuantumProperties(state);
  
  return (
    <div className="mt-4 bg-white p-4 rounded-lg border">
      <h4 className="font-medium text-gray-800 mb-3">Quantum State Details</h4>
      
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <div className="col-span-2 border-b pb-2 mb-1">
          <span className="font-medium">Amplitudes (Magnitude)</span>
        </div>
        <div className="flex justify-between">
          <span>|0⟩ Amplitude:</span>
          <span className="font-mono text-blue-600">{magAlpha.toFixed(4)}</span>
        </div>
        <div className="flex justify-between">
          <span>|1⟩ Amplitude:</span>
          <span className="font-mono text-purple-600">{magBeta.toFixed(4)}</span>
        </div>
        
        <div className="col-span-2 border-b pb-2 mb-1 mt-3">
          <span className="font-medium">Probabilities</span>
        </div>
        <div className="flex justify-between">
          <span>|0⟩ Probability:</span>
          <span className="font-mono text-blue-600">{(prob0 * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>|1⟩ Probability:</span>
          <span className="font-mono text-purple-600">{(prob1 * 100).toFixed(1)}%</span>
        </div>
        
        <div className="col-span-2 border-b pb-2 mb-1 mt-3">
          <span className="font-medium">Phase Information (degrees)</span>
        </div>
        <div className="flex justify-between">
          <span>|0⟩ Phase:</span>
          <span className="font-mono text-blue-600">{phaseAlpha.toFixed(1)}°</span>
        </div>
        <div className="flex justify-between">
          <span>|1⟩ Phase:</span>
          <span className="font-mono text-purple-600">{phaseBeta.toFixed(1)}°</span>
        </div>
        <div className="col-span-2 flex justify-between mt-1">
          <span>Relative Phase (β-α):</span>
          <span className="font-mono text-indigo-600">{relativePhase.toFixed(1)}°</span>
        </div>
      </div>
      
      {/* Visual representation of the relative phase */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium">Relative Phase:</span>
          <span className="text-xs text-gray-500">{relativePhase.toFixed(1)}°</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-indigo-600 h-2.5 rounded-full"
            style={{ width: `${((relativePhase + 180) / 360) * 100}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>-180°</span>
          <span>0°</span>
          <span>+180°</span>
        </div>
      </div>

      {/* Visual representation of amplitudes */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium">Amplitude Magnitudes:</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-xs text-blue-600">|0⟩</div>
          <div className="flex-grow bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${magAlpha * 100}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-500">{magAlpha.toFixed(2)}</div>
        </div>
        
        <div className="flex items-center space-x-2 mt-2">
          <div className="text-xs text-purple-600">|1⟩</div>
          <div className="flex-grow bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-purple-600 h-2.5 rounded-full"
              style={{ width: `${magBeta * 100}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-500">{magBeta.toFixed(2)}</div>
        </div>
      </div>
      
      {/* Phase Wheel Visualization */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium">Phase Wheel:</span>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg flex justify-center items-center">
          <svg width="100" height="100" viewBox="0 0 100 100">
            {/* Circle background */}
            <circle cx="50" cy="50" r="45" fill="white" stroke="#e5e7eb" strokeWidth="2" />
            
            {/* Phase markers */}
            <line x1="50" y1="5" x2="50" y2="15" stroke="#6b7280" strokeWidth="1" />
            <text x="50" y="25" textAnchor="middle" fill="#6b7280" fontSize="8">0°</text>
            
            <line x1="95" y1="50" x2="85" y2="50" stroke="#6b7280" strokeWidth="1" />
            <text x="80" y="53" textAnchor="middle" fill="#6b7280" fontSize="8">90°</text>
            
            <line x1="50" y1="95" x2="50" y2="85" stroke="#6b7280" strokeWidth="1" />
            <text x="50" y="80" textAnchor="middle" fill="#6b7280" fontSize="8">180°</text>
            
            <line x1="5" y1="50" x2="15" y2="50" stroke="#6b7280" strokeWidth="1" />
            <text x="20" y="53" textAnchor="middle" fill="#6b7280" fontSize="8">270°</text>
            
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
        </div>
        <div className="flex justify-center mt-2 text-xs">
          <div className="flex items-center mr-3">
            <div className="w-3 h-3 bg-blue-500 mr-1"></div>
            <span>|0⟩</span>
          </div>
          <div className="flex items-center mr-3">
            <div className="w-3 h-3 bg-purple-500 mr-1"></div>
            <span>|1⟩</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-indigo-500 mr-1"></div>
            <span>Δφ = {relativePhase.toFixed(0)}°</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuantumStateDetails;