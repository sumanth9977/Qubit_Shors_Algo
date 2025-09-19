// QuantumClassicalComparison.jsx
import React, { useState } from 'react';
import QuantumClassicalComparisonOneQubit from './QuantumClassicalComparisonOneQubit';
// Removed import for EnhancedQuantumClassicalComparisonTwoQubit

// Tabs Component
const Tabs = ({ tabs, activeTab, setActiveTab }) => {
  return (
    <div className="border-b border-gray-200 mb-6">
      <div className="flex -mb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`py-2 px-4 text-center ${
              activeTab === tab.id
                ? 'border-b-2 border-indigo-500 text-indigo-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.name}
          </button>
        ))}
      </div>
    </div>
  );
};

// Main Component
const QuantumClassicalComparison = () => {
  // State for tab management
  const [activeTab, setActiveTab] = useState('oneQubit');

  const tabs = [
    { id: 'oneQubit', name: 'Single Bit/Qubit' },
    // Removed 'twoQubit' tab since the component was deleted
    { id: 'educational', name: 'Educational Notes' }
  ];

  return (
    <div className="max-w-full mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        Classical vs Quantum Computing: Interactive Comparison
      </h1>

      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Content based on active tab */}
      {activeTab === 'oneQubit' && <QuantumClassicalComparisonOneQubit />}
      {/* Removed twoQubit tab content since component was deleted */}
      {activeTab === 'educational' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Quantum Computing Educational Resources</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-2">Key Quantum Concepts</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Superposition</h4>
                  <p className="text-sm">
                    Unlike classical bits which must be either 0 or 1, qubits can exist in a 
                    superposition of both states simultaneously, allowing quantum computers to 
                    process multiple possibilities at once.
                  </p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Entanglement</h4>
                  <p className="text-sm">
                    When qubits become entangled, the state of one instantly influences the other, 
                    regardless of distance. This "spooky action at a distance" enables powerful 
                    computational correlations with no classical analogue.
                  </p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Quantum Interference</h4>
                  <p className="text-sm">
                    Quantum algorithms leverage interference patterns to amplify correct answers 
                    and cancel out incorrect ones, allowing quantum computers to find solutions 
                    to certain problems exponentially faster than classical computers.
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Quantum Computing Applications</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white rounded-lg border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left">Field</th>
                      <th className="px-4 py-2 text-left">Application</th>
                      <th className="px-4 py-2 text-left">Quantum Advantage</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-4 py-2">Cryptography</td>
                      <td className="border px-4 py-2">Shor's Algorithm</td>
                      <td className="border px-4 py-2">Exponential speedup for factoring large numbers</td>
                    </tr>
                    <tr>
                      <td className="border px-4 py-2">Database Search</td>
                      <td className="border px-4 py-2">Grover's Algorithm</td>
                      <td className="border px-4 py-2">Quadratic speedup for unsorted searches</td>
                    </tr>
                    <tr>
                      <td className="border px-4 py-2">Chemistry</td>
                      <td className="border px-4 py-2">Quantum Simulation</td>
                      <td className="border px-4 py-2">Efficient modeling of quantum systems</td>
                    </tr>
                    <tr>
                      <td className="border px-4 py-2">Machine Learning</td>
                      <td className="border px-4 py-2">Quantum Neural Networks</td>
                      <td className="border px-4 py-2">Potential speedups for specific learning tasks</td>
                    </tr>
                    <tr>
                      <td className="border px-4 py-2">Optimization</td>
                      <td className="border px-4 py-2">Quantum Annealing</td>
                      <td className="border px-4 py-2">Finding global minima for complex problems</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium mb-2">Further Learning Resources</h3>
              <div className="space-y-2">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium">Books</h4>
                  <ul className="list-disc list-inside text-sm">
                    <li>"Quantum Computing for Everyone" by Chris Bernhardt</li>
                    <li>"Quantum Computing: A Gentle Introduction" by Eleanor Rieffel and Wolfgang Polak</li>
                    <li>"Quantum Computation and Quantum Information" by Michael Nielsen and Isaac Chuang</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium">Online Courses</h4>
                  <ul className="list-disc list-inside text-sm">
                    <li>Quantum Computing Fundamentals - edX</li>
                    <li>Quantum Mechanics and Quantum Computation - Coursera</li>
                    <li>Qiskit Textbook - IBM Quantum Experience</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium">Interactive Tools</h4>
                  <ul className="list-disc list-inside text-sm">
                    <li>IBM Quantum Experience - Run real quantum circuits</li>
                    <li>Quirk - Drag-and-drop quantum circuit simulator</li>
                    <li>Microsoft Quantum Development Kit - Q# programming</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuantumClassicalComparison;