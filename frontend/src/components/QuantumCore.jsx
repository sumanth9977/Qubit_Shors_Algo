// QuantumCore.jsx
import * as math from 'mathjs';

export class QuantumState {
  constructor(numQubits = 1) {
    this.numQubits = numQubits;
    this.dimension = Math.pow(2, numQubits);
    this.stateVector = math.matrix(new Array(this.dimension).fill(0));
    this.stateVector.set([0], 1); // |0⟩ state
  }

  static gates = {
    hadamard: math.matrix([
      [1/Math.sqrt(2), 1/Math.sqrt(2)],
      [1/Math.sqrt(2), -1/Math.sqrt(2)]
    ]),
    pauliX: math.matrix([
      [0, 1],
      [1, 0]
    ]),
    pauliY: math.matrix([
      [0, math.complex(0, -1)],
      [math.complex(0, 1), 0]
    ]),
    pauliZ: math.matrix([
      [1, 0],
      [0, -1]
    ]),
    phase: math.matrix([
      [1, 0],
      [0, math.complex(0, 1)]
    ])
  };

  static tensorProduct(a, b) {
    if (!math.isMatrix(a)) a = math.matrix(a);
    if (!math.isMatrix(b)) b = math.matrix(b);
    return math.kron(a, b);
  }

  static matrixMultiply(matrix, vector) {
    if (!math.isMatrix(matrix)) matrix = math.matrix(matrix);
    if (!math.isMatrix(vector)) vector = math.matrix(vector);
    return math.multiply(matrix, vector);
  }

  constructGateMatrix(gate, targetQubit) {
    let fullGate = math.matrix([[1]]);
    const identity = math.matrix([[1, 0], [0, 1]]);
    
    for (let i = 0; i < this.numQubits; i++) {
      if (i === targetQubit) {
        fullGate = QuantumState.tensorProduct(fullGate, gate);
      } else {
        fullGate = QuantumState.tensorProduct(fullGate, identity);
      }
    }
    
    return fullGate;
  }

  applyGate(gateName, targetQubit) {
    const gate = QuantumState.gates[gateName];
    const gateMatrix = this.constructGateMatrix(gate, targetQubit);
    
    // Apply unitary transformation
    this.stateVector = QuantumState.matrixMultiply(gateMatrix, this.stateVector);
    
    // Convert to array to ensure we can calculate norm
    const stateArray = math.squeeze(math.flatten(this.stateVector.toArray()));
    const normSquared = stateArray.reduce((sum, val) => {
      if (math.typeOf(val) === 'Complex') {
        return sum + (val.re * val.re + val.im * val.im);
      }
      return sum + (val * val);
    }, 0);
    
    const norm = Math.sqrt(normSquared);
    this.stateVector = math.divide(this.stateVector, norm);
    
    return this;
  }

  getProbabilities() {
    const stateArray = math.squeeze(math.flatten(this.stateVector.toArray()));
    return stateArray.map(val => {
      if (math.typeOf(val) === 'Complex') {
        return val.re * val.re + val.im * val.im;
      }
      return val * val;
    });
  }

  getStateString() {
    const stateArray = math.squeeze(math.flatten(this.stateVector.toArray()));
    return stateArray
      .map((amp, idx) => {
        const magnitude = math.typeOf(amp) === 'Complex' 
          ? Math.sqrt(amp.re * amp.re + amp.im * amp.im)
          : Math.abs(amp);
          
        if (magnitude < 1e-10) return '';
        
        const basis = idx.toString(2).padStart(this.numQubits, '0');
        const ampStr = math.typeOf(amp) === 'Complex'
          ? `${amp.re.toFixed(4)}${amp.im >= 0 ? '+' : ''}${amp.im.toFixed(4)}i`
          : amp.toFixed(4);
          
        return `(${ampStr})|${basis}⟩`;
      })
      .filter(s => s)
      .join(' + ');
  }

  getDebugInfo() {
    const stateArray = math.squeeze(math.flatten(this.stateVector.toArray()));
    const probabilities = this.getProbabilities();
    
    return {
      numQubits: this.numQubits,
      dimension: this.dimension,
      stateVector: stateArray,
      probabilities: probabilities,
      normalized: Math.abs(probabilities.reduce((sum, prob) => sum + prob, 0) - 1) < 1e-10
    };
  }

  static createBasisState(numQubits, basisState) {
    const state = new QuantumState(numQubits);
    const index = parseInt(basisState, 2);
    state.stateVector = math.matrix(new Array(state.dimension).fill(0));
    state.stateVector.set([index], 1);
    return state;
  }

  static isUnitary(matrix) {
    if (!math.isMatrix(matrix)) matrix = math.matrix(matrix);
    const adjoint = math.ctranspose(matrix);
    const product = math.multiply(matrix, adjoint);
    const identity = math.identity(matrix.size()[0]);
    return math.norm(math.subtract(product, identity)) < 1e-10;
  }
}

export default QuantumState;