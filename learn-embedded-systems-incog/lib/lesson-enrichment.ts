import type { Lesson } from "./curriculum";

export type EquationNote = { name: string; expression: string; variables: string; validity: string };
export type PracticeNote = { question: string; solution: string };
export type LessonEnrichment = {
  whyItMatters: string;
  assumptions: string[];
  reasoning: string[];
  equations: EquationNote[];
  pitfalls: string[];
  practice: PracticeNote[];
  lab: string;
};

const packs: Record<string, Partial<LessonEnrichment>> = {
  "sampling-nyquist": {
    whyItMatters: "Sampling rate determines whether the digital data can represent the frequency content of the physical signal. A poor choice can create false frequencies that look plausible in a graph.",
    assumptions: ["The signal is band-limited to a highest frequency f_max before sampling.", "Sampling is uniform with period T_s.", "The ideal Nyquist condition is necessary for reconstruction but practical systems also need anti-alias filtering and margin."],
    reasoning: ["Identify the highest frequency that must be preserved, including meaningful harmonics.", "Set a sample rate comfortably above twice that frequency.", "Design the analogue anti-alias filter and verify ADC acquisition time and data throughput."],
    equations: [{name:"Sampling frequency",expression:"f_s = 1/T_s",variables:"f_s: samples per second (Hz); T_s: sampling interval (s).",validity:"Uniform periodic sampling."},{name:"Nyquist condition",expression:"f_s > 2f_max",variables:"f_s: sampling frequency (Hz); f_max: highest signal frequency (Hz).",validity:"Ideal reconstruction for a band-limited signal; practical systems need filtering and margin."}],
    pitfalls: ["A sensor's update rate is not automatically the ADC sampling rate.","Sampling above Nyquist does not remove noise or interference above the desired band.","A high sample rate increases data bandwidth, CPU load and storage demand."],
    practice: [{question:"A vibration signal contains useful components up to 250 Hz. What is the ideal minimum sampling rate condition?",solution:"The ideal condition is f_s > 2×250 = 500 samples/s. A real design selects a higher rate and includes an analogue anti-alias filter."},{question:"What is the sample period at 2 ksample/s?",solution:"T_s = 1/2000 s = 0.0005 s = 0.5 ms."}],
    lab:"Use a safe low-voltage waveform source. Acquire the same periodic signal at two sample rates, plot the samples and explain any apparent frequency change. Keep the input within the board ADC limits."
  },
  "sampling-aliasing": {
    whyItMatters: "Aliasing can make a sensor report a believable but incorrect low-frequency signal. Firmware cannot recover information that was irreversibly folded during sampling.",
    assumptions: ["The simple alias relation assumes uniform sampling and a single sinusoidal component.","The analogue input is not sufficiently band-limited unless an anti-alias filter is applied.","The actual aliased frequency depends on the sampling frequency and folding interval."],
    reasoning: ["Determine the frequency band of interest and unwanted out-of-band energy.","Choose an analogue filter before the ADC.","Sample above the required Nyquist rate and verify the full signal chain."],
    equations: [{name:"Simple alias frequency",expression:"f_alias = |f_signal − k f_s|",variables:"f_alias: folded frequency (Hz); f_signal: input frequency (Hz); f_s: sample rate (Hz); k: integer chosen to fold into the first Nyquist zone.",validity:"Simplified single-tone relation; spectrum folding must be interpreted within 0 to f_s/2."}],
    pitfalls: ["A digital low-pass filter after sampling cannot distinguish an aliased component from a genuine in-band component.","The Nyquist frequency is half the sampling rate, not the sample rate itself.","Real sensor signals contain noise and harmonics, not only one sinusoid."],
    practice: [{question:"A 900 Hz tone is sampled at 1 kHz. What simple first-zone alias appears?",solution:"The component folds to |900 − 1×1000| = 100 Hz. It can therefore appear as a 100 Hz component in the sampled data."},{question:"Where must the anti-alias filter be located?",solution:"Before the ADC, because it must attenuate unwanted analogue frequency components before sampling folds them into the digital band."}],
    lab:"Simulate or inspect a sampled sinusoid at a rate lower than twice its frequency. Plot the samples and compare the apparent frequency with the input frequency."
  },
  "quantisation-resolution": {
    whyItMatters: "ADC bit depth determines the number of output codes, but the actual measurement quality also depends on reference accuracy, noise, non-linearity and sensor conditioning.",
    assumptions: ["The ideal converter is unipolar and spans 0 V to V_ref.","The approximate LSB size uses V_ref/2^n; exact endpoint mapping is device-specific.","Quantisation noise is not assumed to be the only source of measurement error."],
    reasoning: ["Calculate the number of codes from the bit depth.","Estimate the voltage represented by one LSB.","Compare that step size with sensor sensitivity and the total measurement uncertainty."],
    equations: [{name:"Number of ADC codes",expression:"N = 2ⁿ",variables:"N: number of codes; n: resolution in bits.",validity:"Ideal n-bit ADC."},{name:"Approximate voltage per LSB",expression:"q ≈ V_ref/2ⁿ",variables:"q: volts per code step; V_ref: reference voltage (V); n: bits.",validity:"Ideal unipolar approximation."}],
    pitfalls: ["Resolution is not accuracy.","Increasing ADC bit depth is ineffective if sensor noise or reference error is much larger than one LSB.","The input range must be scaled to use the ADC range without exceeding the permitted voltage."],
    practice: [{question:"Estimate the LSB size for a 10-bit ADC with a 5 V reference.",solution:"q ≈ 5/1024 = 0.0048828 V = 4.8828 mV."},{question:"How many distinct codes are available from a 12-bit converter?",solution:"2¹² = 4096 codes, conventionally numbered 0 through 4095."}],
    lab:"Apply several known low-voltage input levels and record ADC codes. Plot the transfer curve and compare observed code steps with the ideal LSB estimate."
  },
  "rc-filters": {
    whyItMatters: "RC networks are common at sensor inputs, reset lines and analogue front ends. Their time and frequency behaviour determine how quickly signals respond and how much noise passes through.",
    assumptions: ["The circuit is a first-order ideal RC low-pass with negligible output loading.","R and C are linear and constant over the operating range.","The source is ideal and parasitic effects are neglected."],
    reasoning: ["Use KCL at the output node: resistor current equals capacitor current.","Substitute i_C = C dv_out/dt and express resistor current as (v_in−v_out)/R.","Rearrange to RC·dv_out/dt + v_out = v_in; the time constant is RC and the cutoff is 1/(2πRC)."],
    equations: [{name:"First-order differential equation",expression:"RC · dv_out/dt + v_out = v_in",variables:"R: resistance (Ω); C: capacitance (F); v_in and v_out: volts; t: seconds.",validity:"Ideal unloaded series-R, shunt-C low-pass."},{name:"Time constant and cutoff",expression:"τ = RC;  f_c = 1/(2πRC)",variables:"τ in seconds; f_c in hertz.",validity:"First-order RC network."}],
    pitfalls: ["The resistance in τ = RC is the resistance seen by the capacitor, not always the labelled series resistor alone.","A capacitor's tolerance and effective capacitance can shift cutoff frequency.","Filtering trades noise rejection against response speed."],
    practice: [{question:"Find the cutoff frequency for R=10 kΩ and C=10 nF.",solution:"RC = 10,000×10×10⁻⁹ = 100 µs. f_c = 1/(2π×100 µs) ≈ 1591.5 Hz."},{question:"What happens to τ if R is halved and C is doubled?",solution:"The product RC is unchanged, so the ideal time constant and cutoff frequency remain unchanged."}],
    lab:"Measure a low-voltage RC step response and a frequency sweep. Compare the measured time constant and −3 dB point with the calculated first-order model."
  },
  "digital-filtering": {
    whyItMatters: "Filtering is a trade-off between noise reduction, delay, computational cost and preservation of fast events. A smoother display is not automatically a better control signal.",
    assumptions: ["The moving-average input samples are uniformly spaced.","The window contains N valid samples.","The simple group-delay expression assumes a linear-phase N-point moving average."],
    reasoning: ["Choose the sample rate and the frequency content that must be preserved.","Choose a window length based on the acceptable smoothing and latency.","Test step response and noise reduction, not only visual smoothness."],
    equations: [{name:"N-point moving average",expression:"y[n] = (1/N) Σ x[n−k],  k=0…N−1",variables:"x[n]: input sample; y[n]: output sample; N: window length (samples).",validity:"Uniformly sampled finite window."},{name:"Moving-average group delay",expression:"t_d = (N−1)/(2f_s)",variables:"t_d in seconds; N: samples; f_s: sample rate (Hz).",validity:"Linear-phase moving average with uniform sampling."}],
    pitfalls: ["A moving average can suppress short peaks that are important fault indicators.","A larger window increases response delay.","Averaging does not remove systematic offset or calibration error."],
    practice: [{question:"A 5-sample moving average runs at 100 samples/s. Estimate its group delay.",solution:"t_d = (5−1)/(2×100) = 0.02 s = 20 ms."},{question:"Why may a moving average be unsuitable for a fast over-current trip signal?",solution:"The averaging window can delay or attenuate a short peak, allowing a fault condition to persist longer before detection. Protection paths need a response matched to the hazard and hardware limits."}],
    lab:"Compare raw and filtered data from a slow sensor signal. Measure noise reduction and step-response delay for two window lengths, then justify which is appropriate for the application."
  },
  "sensor-calibration": {
    whyItMatters: "Calibration converts a sensor's raw electrical output into a physical quantity with known units and a stated operating range.",
    assumptions: ["A linear model is appropriate only over the selected calibration range.","Reference values are traceable and their uncertainty is known.","Sensor warm-up, temperature and mounting conditions are controlled or recorded."],
    reasoning: ["Collect paired sensor outputs and reference values across the intended range.","Estimate slope and offset using a suitable fit.","Inspect residuals and validate using reference points not used to fit the model."],
    equations: [{name:"Linear calibration model",expression:"y = mx + b",variables:"x: sensor output; y: calibrated physical quantity; m: sensitivity; b: offset.",validity:"Linear response over the calibrated range."}],
    pitfalls: ["Two-point calibration does not reveal every nonlinear error.","A calibration coefficient is tied to the sensor, circuit and measurement conditions.","Do not report more decimal places than the uncertainty supports."],
    practice: [{question:"A sensor gives 0.4 V at 0 °C and 2.4 V at 100 °C. Find the linear slope in °C/V.",solution:"m = (100−0)/(2.4−0.4) = 50 °C/V. The offset is −20 °C if x is voltage in volts."},{question:"Why should a calibration be checked at an independent point?",solution:"It tests whether the fitted model predicts measurements beyond the points used to create it and can reveal nonlinearity or overfitting."}],
    lab:"Use a documented sensor and safe reference source. Record paired measurements at multiple points, fit a calibration line and report residuals and uncertainty."
  },
  "measurement-uncertainty": {
    whyItMatters: "Engineering decisions need an honest statement of how much confidence to place in a measurement. Uncertainty prevents false precision and supports defensible tolerances.",
    assumptions: ["Uncertainty contributions are identified with consistent units.","Root-sum-square combination applies to independent standard uncertainties; correlated terms need covariance treatment.","Systematic effects must be corrected or included rather than averaged away."],
    reasoning: ["List sensor, reference, ADC, noise and environmental contributions.","Convert each contribution to the same output unit using sensitivity where needed.","Combine according to the uncertainty model and report a sensible number of significant digits."],
    equations: [{name:"Combined independent standard uncertainty",expression:"u_c = √(u₁² + u₂² + … + u_n²)",variables:"u_i: standard uncertainty contribution in the same unit; u_c: combined standard uncertainty.",validity:"Independent contributions with compatible distributions and standard-uncertainty interpretation."}],
    pitfalls: ["Accuracy, precision, resolution and uncertainty are related but not interchangeable.","Repeated measurements do not remove calibration bias.","Reporting many decimal places does not make a measurement more accurate."],
    practice: [{question:"Two independent uncertainty contributions are ±0.3 V and ±0.4 V as standard uncertainties. Find the combined value.",solution:"u_c = √(0.3²+0.4²) = √0.25 = 0.5 V."},{question:"Can averaging 100 measurements remove a fixed 0.2 V sensor offset?",solution:"No. The fixed offset is systematic and remains in the average unless it is calibrated or corrected."}],
    lab:"Take repeated measurements of a stable low-voltage reference. Separate observed repeatability from instrument accuracy and list other sources that would contribute to the uncertainty budget."
  },
  "pid-control": {
    whyItMatters: "PID control is widely used because it can regulate a physical variable using a relatively simple feedback law, but its gains, sample time and actuator limits must match the plant.",
    assumptions: ["The displayed equation is a continuous-time ideal PID model.","A digital controller requires discretisation and a defined sample interval.","Actuator saturation, measurement noise and plant delay are not represented by the ideal equation."],
    reasoning: ["Define the setpoint, measured output and error sign.","Understand the role of P, I and D before tuning gains.","Set output limits, derivative filtering and anti-windup behaviour before testing on hardware."],
    equations: [{name:"Ideal PID law",expression:"u(t)=Kp·e(t)+Ki∫e(t)dt+Kd·de(t)/dt",variables:"u: controller output; e: setpoint minus measured output; Kp, Ki, Kd: gains with units set by the plant.",validity:"Continuous-time ideal form; practical firmware uses a discrete implementation."}],
    pitfalls: ["Derivative action can amplify high-frequency sensor noise.","Integral action can accumulate while an actuator is saturated, causing windup.","Changing sample period changes the discrete controller behaviour."],
    practice: [{question:"Which PID term responds to accumulated past error?",solution:"The integral term, Ki∫e(t)dt. It can remove steady-state error but needs anti-windup handling when the output saturates."},{question:"Why is derivative filtering often used in a practical controller?",solution:"Differentiation emphasises rapid changes and can amplify measurement noise. Filtering limits high-frequency noise amplification."}],
    lab:"Simulate a simple first-order plant before controlling physical hardware. Change one gain at a time and record rise time, overshoot, settling time and steady-state error."
  },
  "voltage-current": {
    whyItMatters: "Every sensor input, LED output and power rail is governed by voltage differences, charge flow and the impedance of the connected circuit. Confusing voltage with current leads directly to incorrect component selection.",
    assumptions: ["Ohm's law V = IR applies to an approximately ohmic resistor at a specified temperature.", "The resistor is treated as ideal; lead resistance, tolerance and self-heating are neglected in the first calculation.", "The supply is assumed to remain at its stated voltage under load."],
    reasoning: ["Choose a reference direction for current and a polarity for voltage before writing an equation.", "Identify whether the element is ohmic. If it is a diode, LED or transistor, do not assume a constant resistance.", "Use the circuit constraints to find the operating point, then check the component's ratings."],
    equations: [
      { name: "Current as charge flow rate", expression: "I = ΔQ / Δt", variables: "I: current (A); ΔQ: charge (C); Δt: time interval (s).", validity: "Average current over the stated interval. Instantaneous current is i = dq/dt." },
      { name: "Ohm's law", expression: "V = IR", variables: "V: voltage (V); I: current (A); R: resistance (Ω).", validity: "For an approximately linear ohmic element at a fixed operating condition." }
    ],
    pitfalls: ["A 3.3 V GPIO is not a 3.3 A source; voltage rating and current capability are different specifications.", "A resistor limits current only as part of a complete circuit; it does not make every connection safe.", "The voltage across a component is not necessarily the supply voltage when other components are in series."],
    practice: [
      { question: "A 1.5 kΩ resistor is connected across 3.0 V. Find the current in mA.", solution: "I = V/R = 3.0/1500 = 0.002 A = 2 mA. The unit conversion is 1 A = 1000 mA." },
      { question: "If the same resistor is connected to 5.0 V, what happens to current, assuming its resistance stays constant? Explain.", solution: "Current rises to 5/1500 = 3.333 mA. With fixed R, I is directly proportional to V; increasing voltage by 5/3 increases current by the same factor." }
    ],
    lab: "With a low-voltage development board supply and a known resistor, predict the current before measuring it with a correctly configured meter. Compare predicted and measured values and account for resistor tolerance and meter accuracy. Never place a meter in current mode directly across a supply."
  },
  "power-energy": {
    whyItMatters: "A circuit can have correct logic and still fail because a regulator overheats, a battery cannot supply peak current, or a resistor exceeds its power rating.",
    assumptions: ["P = VI uses voltage across and current through the same element, with passive sign convention for absorbed power.", "P = I²R and P = V²/R require an ohmic resistor.", "Thermal resistance, ambient temperature and transient duty cycle must be considered for real components."],
    reasoning: ["Identify the component boundary and use the voltage across that component, not automatically the rail voltage.", "Calculate power in watts and compare it with the rated power under the manufacturer's derating curve.", "Estimate heat flow and temperature rise for components with significant dissipation."],
    equations: [
      { name: "Electrical power", expression: "P = VI", variables: "P: power (W); V: voltage across element (V); I: current into positive-voltage terminal (A).", validity: "Instantaneous form p(t)=v(t)i(t); DC steady-state uses constant values." },
      { name: "Resistor power", expression: "P = I²R = V²/R", variables: "P: power (W); I: current (A); R: resistance (Ω); V: resistor voltage (V).", validity: "Derived by substituting Ohm's law into P=VI; resistor must be approximately ohmic." },
      { name: "Energy over a constant-power interval", expression: "E = Pt", variables: "E: energy (J); P: power (W); t: time (s).", validity: "Power is constant over the interval. Otherwise integrate E = ∫p(t)dt." }
    ],
    pitfalls: ["A resistor's nominal wattage is not a recommended continuous operating target in every enclosure.", "Battery capacity in mAh is charge capacity, not directly energy; voltage and discharge conditions matter.", "Peak current and average current answer different design questions."],
    practice: [
      { question: "A 220 Ω resistor carries 10 mA. Find its dissipation.", solution: "P = I²R = (0.010)² × 220 = 0.022 W = 22 mW." },
      { question: "A 3.3 V device draws 80 mA for 10 minutes. Estimate its energy use in joules, assuming constant current.", solution: "P = 3.3 × 0.080 = 0.264 W. Time = 600 s. E = Pt = 158.4 J." }
    ],
    lab: "Measure the voltage across a low-voltage load and its current using the correct meter connection. Calculate P = VI and compare it with the component's datasheet rating. Record ambient conditions and whether the load is continuous or intermittent."
  },
  "passives": {
    whyItMatters: "Passive components shape supply stability, sensor bandwidth, timing, filtering and switching behaviour. Their transient behaviour is often more important than their DC resistance or nominal value.",
    assumptions: ["The first-order equations use ideal lumped components.", "Capacitor and inductor initial conditions matter when analysing switching events.", "Real components have ESR, leakage, winding resistance, parasitic inductance/capacitance and tolerances."],
    reasoning: ["For a capacitor, track voltage and use i = C dv/dt; a finite current changes its voltage over time.", "For an inductor, track current and use v = L di/dt; a finite voltage changes its current over time.", "For an RC network, identify the resistance seen by the capacitor before calculating the time constant."],
    equations: [
      { name: "Capacitor constitutive relation", expression: "i(t) = C · dv(t)/dt", variables: "i: current (A); C: capacitance (F); dv/dt: voltage slew rate (V/s).", validity: "Ideal capacitor using passive sign convention; leakage and ESR neglected." },
      { name: "Inductor constitutive relation", expression: "v(t) = L · di(t)/dt", variables: "v: voltage (V); L: inductance (H); di/dt: current slew rate (A/s).", validity: "Ideal inductor; winding resistance and magnetic saturation neglected." },
      { name: "First-order RC time constant", expression: "τ = R_eq C", variables: "τ: time constant (s); R_eq: Thevenin resistance seen by capacitor (Ω); C: capacitance (F).", validity: "Single-pole linear RC network. After one τ, a step response has completed about 63.2% of its total change." }
    ],
    pitfalls: ["A capacitor does not hold a fixed voltage regardless of load; its voltage changes according to current and capacitance.", "A decoupling capacitor cannot compensate for poor power routing or an inadequate regulator.", "Capacitor polarity, voltage rating, dielectric and effective capacitance under DC bias can matter."],
    practice: [
      { question: "A 10 µF capacitor carries a constant 1 mA charging current. How quickly does its voltage rise?", solution: "dv/dt = i/C = 0.001/10×10⁻⁶ = 100 V/s, equivalent to 0.1 V/ms." },
      { question: "A 4.7 kΩ resistor and 100 nF capacitor form a first-order RC network. Find τ.", solution: "τ = RC = 4700 × 100×10⁻⁹ = 0.00047 s = 0.47 ms." }
    ],
    lab: "Observe a low-voltage RC step response using a signal source and oscilloscope. Measure the time required to reach approximately 63% of the final voltage and compare it with τ = RC. Use a suitably current-limited, low-voltage setup."
  },
  "binary-logic": {
    whyItMatters: "Registers, masks, protocol fields, addresses and ADC readings are all represented as bit patterns. Understanding the representation prevents errors when inspecting firmware and datasheets.",
    assumptions: ["Unless stated otherwise, integer examples are unsigned binary values.", "A logic level is interpreted using the input pin's specified VIH and VIL thresholds, not an ideal universal 0 V/5 V rule.", "Bit numbering in examples starts at bit 0 for the least-significant bit."],
    reasoning: ["Separate the numeric value from its written representation: binary, decimal and hexadecimal can encode the same value.", "Group binary digits into sets of four to convert to hexadecimal.", "For a register, identify field width, bit position, reset value and reserved-bit rules before modifying it."],
    equations: [{ name: "Unsigned n-bit range", expression: "0 ≤ N ≤ 2ⁿ − 1", variables: "n: number of bits; N: represented unsigned integer.", validity: "Applies to an unsigned fixed-width binary representation." }],
    pitfalls: ["Hexadecimal is a notation, not a separate storage format.", "A bit pattern does not by itself reveal signedness or data meaning.", "Logic high is a voltage range defined by the device, not necessarily exactly the supply voltage."],
    practice: [
      { question: "Convert 0b1101 0110 to hexadecimal and decimal.", solution: "The nibbles are 1101 = D and 0110 = 6, so hexadecimal is 0xD6. Decimal is 13×16 + 6 = 214." },
      { question: "How many distinct values can an unsigned 10-bit field represent?", solution: "There are 2¹⁰ = 1024 distinct values, from 0 through 1023." }
    ],
    lab: "Open a peripheral register description in a datasheet or reference manual. Identify a multi-bit field, write its mask in binary and hexadecimal, and explain what each bit position controls."
  },
  "boolean": {
    whyItMatters: "Boolean logic is the foundation of hardware enables, alarm conditions, state transitions and firmware decisions.",
    assumptions: ["Boolean variables take one of two abstract values: 0 or 1.", "A truth table describes logical behaviour, not the analogue voltage margins or propagation delay of a physical gate.", "Combinational expressions have no stored state unless a sequential element is introduced."],
    reasoning: ["List all input combinations; n independent binary inputs have 2ⁿ combinations.", "Evaluate each operator using its truth table.", "Simplify only when the replacement expression is logically equivalent for every input combination."],
    equations: [{ name: "De Morgan's laws", expression: "¬(A ∧ B) = ¬A ∨ ¬B;  ¬(A ∨ B) = ¬A ∧ ¬B", variables: "A and B: Boolean variables; ¬: NOT; ∧: AND; ∨: OR.", validity: "Valid Boolean identities for two-valued logic." }],
    pitfalls: ["XOR is true when inputs differ; it is not the same as OR.", "A truth table does not describe propagation delay or glitches.", "Software operator precedence can change an expression; use parentheses when intent is not obvious."],
    practice: [
      { question: "For A=1 and B=0, evaluate A XOR B and NOT(A AND B).", solution: "A XOR B = 1 because the inputs differ. A AND B = 0, so NOT(A AND B) = 1." },
      { question: "A motor enable requires both a valid supply and a closed safety interlock. Write the Boolean expression.", solution: "ENABLE = SUPPLY_VALID AND INTERLOCK_CLOSED. If either condition is false, the enable is false." }
    ],
    lab: "Create a truth table for a two-condition firmware interlock, then compare the table with the corresponding C boolean expression. Test all input combinations in a simulator or with low-voltage logic inputs."
  },
  "cpu-basics": {
    whyItMatters: "Understanding the CPU datapath makes instruction timing, registers, interrupts, stack behaviour and compiler output much easier to reason about.",
    assumptions: ["The fetch-decode-execute sequence is a simplified conceptual model.", "Modern processors may pipeline, cache, speculate or overlap several instructions.", "Instruction timing depends on the architecture, memory system and peripheral wait states."],
    reasoning: ["Identify the instruction and the operands it needs.", "Trace where operands are read, which functional unit acts on them and where the result is written.", "Check whether memory, branches, interrupts or pipeline hazards add extra cycles."],
    pitfalls: ["A clock frequency is not the same as instructions per second.", "A register is not automatically a peripheral register; CPU registers and memory-mapped peripheral registers are different concepts.", "The simplified instruction cycle should not be used to predict exact timing without the target core's documentation."],
    practice: [
      { question: "Why can a CPU register usually be accessed faster than external RAM?", solution: "Registers are implemented inside or very close to the processor datapath and are designed for immediate operand access. External memory adds interconnect and memory-controller latency." },
      { question: "A 100 MHz clock has a 10 ns period. Does that guarantee every instruction completes in 10 ns?", solution: "No. Instructions may require multiple cycles, memory may add wait states, and pipelines can overlap execution. Clock period alone does not determine instruction latency." }
    ],
    lab: "Use a debugger's disassembly and register view on a simple program. Follow one arithmetic instruction from its operands to its destination register; compare the observed behaviour with the target architecture manual."
  },
  "memory-map": {
    whyItMatters: "A memory map explains where code, RAM, non-volatile storage and peripheral registers exist in the processor's address space.",
    assumptions: ["The example is a conceptual memory-mapped I/O model; exact addresses and access widths are MCU-specific.", "A peripheral register may have read side effects, write-one-to-clear semantics or reserved bits.", "Bus bridges, caches and protection units can affect access behaviour."],
    reasoning: ["Find the address range in the reference manual.", "Identify the register offset and calculate the absolute address only from the documented base and offset.", "Check access width, reset value, writable fields and side effects before reading or writing."],
    pitfalls: ["Not every valid address refers to RAM.", "A register read is not always passive; status flags can have read-to-clear behaviour.", "Never copy an address from a different MCU family or silicon revision."],
    practice: [
      { question: "A peripheral base address is 0x4000_0000 and a register offset is 0x20. What is the register address?", solution: "Add the offset to the base: 0x4000_0000 + 0x20 = 0x4000_0020. This is only valid if those values come from the selected device's documentation." },
      { question: "Why must reserved bits be handled carefully?", solution: "The manufacturer may require reserved bits to retain specified values. Writing arbitrary values can cause undefined behaviour or interfere with future-compatible hardware functions." }
    ],
    lab: "Choose one peripheral in the exact board MCU reference manual. Record its base address, one register offset, access width, reset value and field descriptions. Do not write to an unknown address."
  },
  "c-types": {
    whyItMatters: "Embedded systems operate with fixed-width registers, limited memory and binary protocols. Integer width and signedness directly affect range, arithmetic and data interpretation.",
    assumptions: ["C guarantees minimum ranges for standard integer types, but exact widths can depend on the implementation.", "Use stdint.h fixed-width types when a protocol or register requires an exact width.", "Signed overflow is undefined behaviour in C; unsigned arithmetic wraps modulo 2ⁿ."],
    reasoning: ["Determine the required numeric range, not just the smallest-looking type.", "Choose signedness based on whether negative values are meaningful.", "Check promotions, conversions and overflow at every arithmetic boundary."],
    equations: [{ name: "Unsigned n-bit range", expression: "0 … 2ⁿ − 1", variables: "n: width in bits; range values are integers.", validity: "Unsigned fixed-width binary integer." }, { name: "Signed two's-complement range", expression: "−2ⁿ⁻¹ … 2ⁿ⁻¹ − 1", variables: "n: width in bits.", validity: "Common two's-complement representation used by modern embedded targets; verify the language implementation." }],
    pitfalls: ["Do not assume int is always 16 or 32 bits without checking the target.", "Casting after an overflowing signed operation does not repair the overflow.", "Use format specifiers that match the actual integer type."],
    practice: [
      { question: "What is the unsigned range of uint8_t?", solution: "Eight bits provide 2⁸ = 256 values, so the range is 0 to 255." },
      { question: "Why can adding 1 to an 8-bit unsigned value of 255 produce 0?", solution: "Unsigned arithmetic is modulo 2⁸. The mathematical result 256 is reduced modulo 256, giving 0." }
    ],
    lab: "Inspect the target compiler's integer widths and use uint8_t, uint16_t and uint32_t in a small data-format exercise. Check boundary values and compiler warnings."
  },
  "c-pointers": {
    whyItMatters: "Pointers are central to arrays, peripheral drivers, buffers, callbacks and memory-efficient firmware. They are also a major source of memory faults when used without clear ownership and bounds.",
    assumptions: ["A pointer is an object that stores an address or a null pointer value; it is not itself the data it points to.", "Pointer arithmetic is defined only within an array object and one position past its end.", "The pointed-to object's lifetime and alignment must be valid for the access."],
    reasoning: ["Identify the pointer's declared type; it determines how dereferencing and pointer arithmetic are interpreted.", "Trace the address separately from the value stored at that address.", "Check nullness, lifetime, bounds, alignment and ownership before dereferencing."],
    pitfalls: ["An uninitialised pointer does not point to safe storage.", "A pointer to a local variable becomes invalid after the function returns.", "Array indexing does not automatically perform bounds checking in C."],
    practice: [
      { question: "If int a[4] is an array, what does a + 1 represent?", solution: "It points to the next int element, not necessarily the next byte. The address advances by sizeof(int) bytes." },
      { question: "Why is returning the address of a non-static local variable unsafe?", solution: "The local object's lifetime ends when the function returns. The returned pointer then refers to an object whose lifetime has ended." }
    ],
    lab: "Read a short C function that receives a buffer pointer and length. Trace the pointer and index values, then identify the exact bounds check needed before each array access."
  },
  "registers": {
    whyItMatters: "Peripheral registers are the control and observation interface between firmware and hardware. Correct bit-field operations are essential for reliable low-level programming.",
    assumptions: ["Register addresses, reset values and access semantics are specific to the exact MCU.", "The examples assume a documented memory-mapped register with ordinary read/write semantics.", "Concurrency with interrupts or other bus masters may require atomic set/clear registers or critical sections."],
    reasoning: ["Read the register description and identify the field mask.", "Construct the mask with an unsigned type of sufficient width.", "Use the documented set, clear or write sequence and preserve unrelated fields when required."],
    equations: [{ name: "Set a bit", expression: "reg = reg | mask", variables: "reg: register value; mask: bit mask with target bit(s) set.", validity: "Only for registers where read-modify-write is permitted and safe." }, { name: "Clear a bit", expression: "reg = reg & ~mask", variables: "reg: register value; mask: bit mask.", validity: "Only where read-modify-write is safe; hardware may provide dedicated atomic clear registers." }],
    pitfalls: ["Read-modify-write can lose updates if an interrupt or hardware changes the same register between read and write.", "Write-one-to-clear status flags must not be handled like ordinary stored bits.", "Reserved fields must follow the manufacturer's prescribed values."],
    practice: [
      { question: "What mask selects bit 5 in a 32-bit register?", solution: "Use 1U << 5, which is hexadecimal 0x00000020." },
      { question: "What does reg &= ~(1U << 3) do?", solution: "It clears bit 3 and leaves other bits unchanged in the software expression, assuming ordinary read-modify-write semantics are valid for that register." }
    ],
    lab: "Use a reference manual to decode a GPIO mode register field. Calculate the bit positions and mask on paper before using a vendor-supported API or a simulator."
  },
  "volatile": {
    whyItMatters: "Memory-mapped registers and asynchronously changing data require the compiler to preserve observable accesses. Misusing volatile can create subtle failures that disappear during debugging.",
    assumptions: ["volatile constrains certain compiler optimisations for accesses to the qualified object.", "volatile does not provide atomicity, mutual exclusion, cache coherency or a general inter-thread memory-order guarantee.", "The exact C implementation and platform ABI determine hardware access details."],
    reasoning: ["Use volatile when an object can change outside the current flow in a way the compiler must observe, such as a documented MMIO register.", "Use atomics or platform synchronisation for shared concurrent data.", "Use const to express that code must not modify an object through that access path; const and volatile solve different problems."],
    pitfalls: ["Declaring every variable volatile does not make firmware safer.", "volatile is not a substitute for an interrupt-safe critical section.", "A volatile 32-bit access is not guaranteed atomic on every processor."],
    practice: [
      { question: "Does volatile make an increment operation atomic?", solution: "No. Increment is a read-modify-write sequence. Another execution context can interleave unless an appropriate atomic or synchronisation mechanism is used." },
      { question: "Why is a peripheral register often declared through a volatile-qualified pointer?", solution: "The hardware can change the register independently of ordinary program flow, and reads or writes are observable device transactions that must not be optimised away as ordinary memory operations." }
    ],
    lab: "Compare compiler output for a polling loop that reads a normal variable and a volatile-qualified variable. Explain why the generated access pattern differs, then identify what additional mechanism would be needed for safe concurrency."
  },
  "gpio": {
    whyItMatters: "GPIO is the simplest bridge between firmware and the outside circuit, but the electrical mode, logic thresholds, current capability and external wiring determine whether it behaves correctly.",
    assumptions: ["GPIO voltage and current limits are device-specific and must be checked in the datasheet.", "The logic input thresholds are not assumed to be exactly 0 V and VDD.", "External loads are assumed to remain within the pin's permitted electrical limits."],
    reasoning: ["Determine whether the pin is an input, push-pull output, open-drain output or alternate-function pin.", "Check pull-up/pull-down configuration and whether the input can float.", "Calculate the external load and verify voltage compatibility, current and protection requirements."],
    pitfalls: ["A floating input can change state unpredictably due to noise.", "A GPIO pin is not a general-purpose power supply for motors, relays or high-current loads.", "Not every pin on a development board is available or safe at every boot state."],
    practice: [
      { question: "Why can an unconnected digital input read alternating values?", solution: "The input is floating and can be influenced by leakage, coupled noise and environmental electric fields. A defined pull-up or pull-down establishes a known idle state." },
      { question: "Why should a motor be driven through a suitable driver rather than directly from a GPIO?", solution: "A motor can require current beyond the GPIO rating and generates inductive transients. A driver stage handles load current and appropriate transient suppression." }
    ],
    lab: "Use a development board input with a documented internal pull-up and a low-voltage switch. Observe idle and pressed states in firmware, then explain the electrical path and active logic level."
  },
  "interrupts": {
    whyItMatters: "Interrupts let a processor respond to events without continuously polling every source, but poorly designed handlers can cause missed events, latency and race conditions.",
    assumptions: ["Interrupt behaviour and priority rules depend on the processor and interrupt controller.", "An ISR should be short and bounded unless the platform explicitly supports longer work.", "Shared state between ISR and foreground code needs an appropriate concurrency strategy."],
    reasoning: ["Identify the event source and how its flag is asserted and cleared.", "Determine masking, priority and nesting behaviour from the processor documentation.", "Capture the minimum necessary information in the handler and defer lengthy processing to foreground or a task."],
    pitfalls: ["An ISR is not automatically safe to call every library function from.", "volatile alone does not make multi-step shared data updates atomic.", "Long interrupt-disabled intervals increase worst-case response latency."],
    practice: [
      { question: "Why should lengthy display updates usually not run inside a high-frequency ISR?", solution: "They extend interrupt execution time, block other work, increase latency and can miss time-critical events. The ISR should capture an event and defer display work." },
      { question: "What must be checked before clearing an interrupt flag?", solution: "The peripheral's documented clear mechanism. Some flags clear by writing one, reading a register, or performing a specific sequence; an incorrect clear can lose or retain events." }
    ],
    lab: "Trace one timer or GPIO interrupt example from the MCU vendor's documentation. Draw the event-to-flag-to-CPU-to-handler path and identify the flag-clear sequence."
  },
  "uart": {
    whyItMatters: "UART is widely used for console output, module communication, bootloaders and diagnostics. Both ends must agree on framing and electrical signalling.",
    assumptions: ["UART is asynchronous; the two endpoints share a configured baud rate and frame format rather than a forwarded clock.", "A logic-level UART is not automatically RS-232 voltage signalling.", "The example assumes compatible logic voltage levels and a common reference ground."],
    reasoning: ["Check TX-to-RX crossing and common ground.", "Match baud rate, data bits, parity and stop bits at both endpoints.", "Check voltage compatibility and signal integrity before connecting devices."],
    equations: [{ name: "Approximate bit time", expression: "T_bit = 1 / baud", variables: "T_bit: seconds per bit; baud: symbols per second. For ordinary binary UART, one symbol carries one bit.", validity: "Nominal timing; actual sampling tolerance depends on both clocks and UART implementation." }],
    pitfalls: ["TX connects to the other device's RX, not TX-to-TX for a normal two-node link.", "A baud-rate match does not fix incompatible voltage levels.", "The start bit, data bits, optional parity and stop bit all contribute to frame duration."],
    practice: [
      { question: "At 9600 baud, what is the nominal bit time?", solution: "T = 1/9600 s = 104.1667 µs." },
      { question: "For 8-N-1 framing, how many bit times are used for one byte?", solution: "One start bit + eight data bits + no parity + one stop bit = 10 bit times. At 9600 baud this is about 1.0417 ms per frame, excluding inter-frame gaps." }
    ],
    lab: "Connect two documented compatible logic-level UART interfaces using crossed TX/RX and common ground. Start at a conservative baud rate, transmit a short message and inspect the waveform with an oscilloscope or logic analyser."
  },
  "i2c-spi": {
    whyItMatters: "I²C and SPI solve different multi-device communication problems. Selecting the wrong bus can increase pin count, constrain throughput or complicate addressing and signal integrity.",
    assumptions: ["I²C uses open-drain/open-collector signalling with pull-up resistors on SDA and SCL.", "SPI is described using a common four-wire full-duplex arrangement; implementations vary.", "Voltage compatibility and bus capacitance must be checked for all connected devices."],
    reasoning: ["List the number of devices, required throughput, wiring distance and available MCU pins.", "For I²C, check address conflicts, pull-up sizing, bus capacitance and clock mode.", "For SPI, check chip-select strategy, clock polarity/phase, maximum frequency and board routing."],
    pitfalls: ["I²C pull-ups are not optional in a normal open-drain bus.", "SPI does not define one universal connector or device-discovery mechanism.", "A device's maximum clock rate may be lower than the controller's capability."],
    practice: [
      { question: "Why does I²C need pull-up resistors?", solution: "Devices pull the bus low but release it for a high state. The pull-up establishes the high level and the rise time is set by resistance and bus capacitance." },
      { question: "Which bus usually needs an individual chip-select signal for each SPI peripheral?", solution: "A conventional SPI controller uses a chip-select line for each peripheral, although decoder or daisy-chain arrangements can reduce pin use in some systems." }
    ],
    lab: "Compare the wiring diagrams and timing diagrams for one I²C sensor and one SPI display in their datasheets. Record signal names, idle levels, maximum clock rates and voltage requirements before wiring."
  },
  "realtime": {
    whyItMatters: "A real-time system is judged by whether it produces the correct result before a deadline, not simply by average speed or high CPU utilisation.",
    assumptions: ["A deadline is defined by the system requirement and its consequences.", "Execution-time analysis must include relevant blocking, interrupt and scheduling overhead.", "Average execution time is not a substitute for worst-case or suitably bounded execution time."],
    reasoning: ["Define event arrival, required response and deadline.", "Bound execution time and blocking under the expected workload.", "Analyse worst-case response time and verify it under stress on the target hardware."],
    pitfalls: ["Fast average performance does not prove deadline compliance.", "A task that is late can be incorrect even if its numerical result is accurate.", "Priority assignment without blocking analysis can create unexpected delays."],
    practice: [
      { question: "A control task must finish every 10 ms but sometimes takes 12 ms. Is it real-time correct?", solution: "No, not under that requirement. The execution exceeds the 10 ms deadline on those occasions; the design needs a bounded execution path or a revised requirement." },
      { question: "Why can a low-priority task delay a high-priority task?", solution: "The low-priority task may hold a shared resource or disable interrupts, creating blocking that must be included in response-time analysis." }
    ],
    lab: "Measure task execution time on the target using a hardware timer or GPIO instrumentation. Repeat under communication and interrupt load; distinguish observed maximum from a proven worst-case bound."
  },
  "timers-pwm": {
    whyItMatters: "Hardware timers provide precise time bases for periodic events, pulse measurement, motor control, LED dimming and communication timing without relying on software delay loops.",
    assumptions: ["The timer clock and prescaler are known from the target clock tree.", "The basic PWM model uses edge-aligned counting; centre-aligned and advanced timer modes differ.", "Timer register conventions and off-by-one behaviour are MCU-specific."],
    reasoning: ["Find the actual timer input clock, including any prescaler or clock-tree multiplier.", "Choose a counter period for the required frequency.", "Choose a compare value for duty cycle, then verify polarity, resolution and output pin mapping."],
    equations: [{ name: "PWM frequency (simple up-counter model)", expression: "f_PWM = f_timer / ((PSC + 1)(ARR + 1))", variables: "f_timer: timer clock (Hz); PSC: prescaler register; ARR: auto-reload value.", validity: "Common edge-aligned timer model; confirm exact timer counting and repetition rules for the MCU." }, { name: "Duty cycle", expression: "D = t_on / T × 100%", variables: "t_on: high time (s); T: period (s); D: duty cycle (%).", validity: "For a periodic rectangular waveform with defined active-high interval." }],
    pitfalls: ["PWM duty cycle is not automatically equal to motor speed or LED brightness; the load dynamics matter.", "The timer clock may not equal the CPU clock.", "Changing ARR can alter resolution and frequency together."],
    practice: [
      { question: "A 1 kHz PWM signal has a 30% active-high duty cycle. What are the period and high time?", solution: "T = 1/1000 = 1 ms. High time = 0.30 × 1 ms = 0.30 ms = 300 µs." },
      { question: "Why must the timer input clock be checked before calculating PSC and ARR?", solution: "The timer may be clocked from a bus domain with prescalers or clock multipliers. Using the CPU frequency blindly can produce the wrong PWM frequency." }
    ],
    lab: "Configure a low-voltage LED PWM output using a documented board pin. Measure frequency and duty cycle with a logic analyser or oscilloscope and compare them with the timer calculation."
  },
  "adc": {
    whyItMatters: "An ADC converts a continuous analogue voltage into a finite digital code. Resolution, reference voltage, input range, sampling and noise determine what the reading actually means.",
    assumptions: ["The ideal unipolar ADC model uses an input range from 0 V to V_ref.", "The ideal quantisation step is approximated by V_ref/2ⁿ; endpoint code conventions can affect exact transfer equations.", "The input source must meet the ADC's acquisition-time and impedance requirements."],
    reasoning: ["Identify ADC resolution n and the actual reference voltage.", "Check the analogue input range and whether an external divider or buffer is required.", "Consider sampling time, source impedance, noise, calibration and quantisation error."],
    equations: [{ name: "Number of codes", expression: "N_codes = 2ⁿ", variables: "n: ADC resolution in bits; N_codes: number of distinct output codes.", validity: "Ideal n-bit converter." }, { name: "Approximate LSB size", expression: "q ≈ V_ref / 2ⁿ", variables: "q: voltage step (V); V_ref: reference voltage (V); n: resolution (bits).", validity: "Ideal unipolar ADC approximation; check the exact transfer function and endpoint convention in the datasheet." }],
    pitfalls: ["A 12-bit ADC does not guarantee 12-bit accuracy.", "The ADC reference and analogue ground quality directly affect the voltage interpretation.", "A sensor output above the ADC's allowed input range can damage the input or produce invalid readings."],
    practice: [
      { question: "Estimate the LSB size of an ideal 12-bit ADC with a 3.3 V reference.", solution: "q ≈ 3.3/4096 = 0.0008057 V = 0.8057 mV." },
      { question: "What code count does an ideal 10-bit ADC provide?", solution: "2¹⁰ = 1024 distinct codes, normally numbered 0 through 1023." }
    ],
    lab: "Use a low-voltage adjustable source within the board's documented ADC input range. Record several known input voltages and ADC codes, plot code against voltage, and estimate offset, gain and noise."
  },
  "kcl-kvl": {
    whyItMatters: "Kirchhoff's laws turn a circuit drawing into a solvable system of equations. They are the basis of nodal analysis, mesh analysis and systematic fault finding.",
    assumptions: ["KCL follows conservation of charge at a node; lumped-circuit analysis assumes no significant unmodelled charge accumulation at the node.", "KVL follows energy conservation around a loop; lumped-circuit analysis assumes induced distributed effects are negligible or modelled separately.", "Choose a consistent sign convention for all currents and voltage rises/drops."],
    reasoning: ["Label essential nodes and choose a reference node.", "Assign current directions; a negative answer means the actual direction is opposite the assumed direction.", "Write one independent KCL equation per non-reference node and use component relations to solve."],
    equations: [{ name: "Kirchhoff's Current Law", expression: "Σ I_entering = Σ I_leaving", variables: "I: branch current (A), with directions defined consistently.", validity: "Conservation of charge at a node." }, { name: "Kirchhoff's Voltage Law", expression: "Σ ΔV_around a closed loop = 0", variables: "ΔV: signed voltage rise or drop (V).", validity: "Energy conservation for a lumped circuit loop." }],
    pitfalls: ["Do not mix assumed current directions halfway through an equation.", "A negative branch current is not a failed calculation; it indicates the real direction is opposite the reference arrow.", "A node voltage is measured relative to the chosen reference node."],
    practice: [
      { question: "At a node, 5 mA and 2 mA enter while one branch leaves. Find the leaving current.", solution: "KCL gives I_leave = 5 + 2 = 7 mA." },
      { question: "A loop has a +12 V source rise and drops of 7 V and 5 V. Check KVL.", solution: "+12 − 7 − 5 = 0 V, so the signed sum around the loop is zero." }
    ],
    lab: "Choose a simple, low-voltage resistor network. Predict node voltages and branch currents with KCL/KVL, then measure with a multimeter and compare the deviations with resistor tolerance and instrument accuracy."
  },
  "diodes-transistors": {
    whyItMatters: "GPIO pins cannot directly control every load. Diodes and transistors provide rectification, switching, amplification and protection interfaces between logic and physical loads.",
    assumptions: ["The diode forward-voltage approximation is only a simplified operating-point model.", "A BJT or MOSFET must be selected and biased using its datasheet, not just its headline current rating.", "Inductive loads require an appropriate transient-management strategy."],
    reasoning: ["Identify the load voltage, steady current, startup or stall current and switching frequency.", "Choose a transistor with suitable voltage, current, thermal and drive characteristics.", "Calculate gate/base drive and losses, then add protection components required by the load."],
    pitfalls: ["A MOSFET's low R_DS(on) may be specified at a gate voltage higher than the MCU can provide.", "A transistor is not an ideal switch; conduction and switching losses create heat.", "A flyback diode is appropriate for many DC inductive loads but is not a universal solution for every topology."],
    practice: [
      { question: "Why is a logic-level MOSFET important when switching a load from a 3.3 V MCU?", solution: "Its on-resistance must be specified at a gate-source voltage the MCU can actually provide. A low threshold voltage alone does not guarantee low conduction loss." },
      { question: "Why can switching off a relay coil create a voltage transient?", solution: "The coil stores magnetic energy. Its current cannot change instantaneously, so the collapsing field produces a voltage that requires a designed current path or clamp." }
    ],
    lab: "Study a vendor-approved low-voltage transistor driver circuit and its datasheet. Calculate expected load current and conduction loss on paper before testing with a small, current-limited load. Do not connect a motor or relay directly to a GPIO."
  },
  "flip-flops": {
    whyItMatters: "Sequential logic stores state. Registers, counters, synchronisers and finite-state machines all depend on memory elements and clocked transitions.",
    assumptions: ["The ideal synchronous model changes state on a defined active clock edge.", "Setup and hold requirements must be met at the physical device pins.", "Metastability cannot be eliminated entirely when asynchronous signals cross clock domains; its probability can be reduced."],
    reasoning: ["Separate combinational next-state logic from the storage element.", "Identify the active clock edge and reset behaviour.", "Check setup, hold, clock skew and asynchronous input handling."],
    pitfalls: ["A latch is level-sensitive; a flip-flop is edge-triggered in the common digital design model.", "An asynchronous input can violate setup/hold timing.", "Adding more logic does not automatically solve metastability."],
    practice: [
      { question: "What is the key timing difference between a level-sensitive latch and an edge-triggered flip-flop?", solution: "A latch can respond while its enable level is active; an edge-triggered flip-flop samples at a specified clock edge." },
      { question: "Why are two flip-flops often used to synchronise a slow asynchronous input?", solution: "The first stage may become metastable; the second gives additional time for it to resolve before the signal is used by downstream synchronous logic." }
    ],
    lab: "Simulate a D flip-flop and a two-stage synchroniser. Apply an asynchronous input transition near a clock edge and discuss why the synchroniser reduces risk but does not create a mathematical guarantee of zero metastability."
  },
  "fsm": {
    whyItMatters: "A finite-state machine makes control behaviour explicit. It is useful for button handling, communication protocols, sensor sequences, boot logic and fault recovery.",
    assumptions: ["The machine has a finite set of states and transitions driven by defined events or conditions.", "A transition function and output function define behaviour; Moore and Mealy output timing differs.", "The implementation must define reset and invalid-state recovery."],
    reasoning: ["Write the states in plain language before writing code.", "List the event or guard condition for every transition.", "Define outputs and timeouts for each state, then test all transitions and error paths."],
    pitfalls: ["A long chain of unrelated if statements can hide missing transitions.", "A blocking delay can prevent a state machine from responding to another event.", "Every state should have a defined response to unexpected or invalid input."],
    practice: [
      { question: "Design the states for a device that waits for a button, starts a measurement, displays the result and returns to idle.", solution: "A simple model is IDLE → MEASURING → DISPLAYING → IDLE, with explicit timeout and fault transitions. The button event triggers IDLE to MEASURING." },
      { question: "Why should a state machine define a timeout for a sensor that may never respond?", solution: "Without a timeout, the system can remain stuck indefinitely. A bounded wait allows recovery, fault reporting or a safe fallback." }
    ],
    lab: "Draw a state diagram for a sensor-and-display application. Create a transition table and verify that every state has defined behaviour for success, timeout and invalid input."
  },
  "digital-timing": {
    whyItMatters: "Digital circuits can produce logically correct data that is sampled at the wrong time. Setup, hold, propagation delay and clock skew determine whether data is captured reliably.",
    assumptions: ["Timing analysis uses specified minimum and maximum delays over voltage, temperature and process conditions.", "The receiving element samples data at a defined clock edge.", "Clock uncertainty and skew are included in a real timing budget."],
    reasoning: ["Identify the launch and capture clock edges.", "Calculate the latest data arrival for setup and earliest data change for hold.", "Compare both with the receiving element's setup and hold requirements."],
    pitfalls: ["Increasing clock frequency reduces the available cycle time.", "A setup violation and a hold violation are different timing failures.", "A logic analyser may show the bit sequence but not prove setup/hold margin at the MCU pin."],
    practice: [
      { question: "A receiving flip-flop needs 2 ns setup time. Data arrives 7 ns before the active clock edge. What is the nominal setup margin?", solution: "7 ns − 2 ns = 5 ns, before accounting for clock uncertainty, skew and other path constraints." },
      { question: "Does slowing a clock always fix a hold-time violation?", solution: "No. Hold checks concern data changing too soon after the capture edge; changing the clock period may not improve that minimum-delay condition." }
    ],
    lab: "Inspect a digital interface timing diagram in a peripheral datasheet. Mark the sampling edge, setup interval, hold interval and maximum propagation time."
  },
  "debounce": {
    whyItMatters: "Mechanical switches do not produce one clean transition. Debouncing prevents a single physical press from being interpreted as multiple digital events.",
    assumptions: ["Switch bounce duration varies by switch type, age, circuit and environment.", "A software debounce interval is a design parameter, not a universal constant.", "Input synchronisation may also be needed when a switch is asynchronous to the MCU clock."],
    reasoning: ["Measure or obtain a realistic bounce-time range for the switch.", "Choose a filtering method: time qualification, stable-sample counting or a hardware RC plus digital input.", "Verify both responsiveness and rejection of bounce under repeated operation."],
    pitfalls: ["A long delay inside the main loop can block other work.", "Debouncing does not replace electrical input conditioning or ESD protection.", "A single arbitrary delay may fail with a different switch or environment."],
    practice: [
      { question: "A switch bounces for up to 8 ms in measured tests. Why might a 1 ms debounce interval be unreliable?", solution: "The input may appear stable briefly before another bounce transition occurs. The chosen interval is shorter than the observed worst bounce duration." },
      { question: "Why is a timestamp-based debounce often preferable to delay(20) in a responsive application?", solution: "It allows the main loop to continue servicing other work while checking whether the input has remained stable for the required interval." }
    ],
    lab: "Capture a low-voltage pushbutton waveform with a logic analyser or oscilloscope. Compare raw transitions with a software-debounced state and record the response latency."
  },
  "sensor-conditioning": {
    whyItMatters: "A sensor's raw output is rarely a perfect representation of the physical quantity. Conditioning, calibration and error analysis turn a voltage or digital code into a defensible measurement.",
    assumptions: ["The sensor transfer function and operating range are taken from its datasheet or calibration data.", "The ADC input and conditioning circuit remain within electrical limits.", "Noise and uncertainty are treated as measurable quantities rather than assumed to be zero."],
    reasoning: ["Identify the measurand, sensor transfer function, units and operating range.", "Check loading, bias, gain, filtering and ADC input range.", "Calibrate against a reference and report uncertainty, repeatability and response time."],
    pitfalls: ["ADC resolution is not the same as sensor accuracy.", "Averaging reduces some random noise but does not remove systematic calibration error.", "A divider or amplifier can introduce its own tolerance and temperature drift."],
    practice: [
      { question: "A sensor produces 0.5 V at 0 units and 2.5 V at 100 units. Assuming linear behaviour, what quantity corresponds to 1.5 V?", solution: "The output has risen by 1.0 V from a 2.0 V span, which is 50% of full-scale. The corresponding value is 50 units." },
      { question: "Why can averaging 16 samples improve a noisy reading but fail to correct a sensor offset?", solution: "Averaging can reduce uncorrelated random noise, but a systematic offset is present in every sample and remains after averaging." }
    ],
    lab: "Collect repeated readings at two or more known reference conditions. Plot output against reference value, estimate a calibration relationship and report residual error rather than presenting only a single reading."
  },
  "low-power-mcu": {
    whyItMatters: "Battery-powered embedded products are constrained by average current, peak current, wake-up latency and battery self-discharge. Low-power design is an architectural problem, not just a sleep API call.",
    assumptions: ["Current values depend on exact silicon, board circuitry, peripherals and measurement setup.", "A simple average-current estimate assumes known duty cycle and stable operating modes.", "Wake-up and radio bursts can dominate peak current even when average current is low."],
    reasoning: ["Measure the full system, including regulator, sensors, LEDs and debug interfaces.", "Estimate active and sleep duty cycles and include wake-up overhead.", "Choose wake sources and sampling intervals from the actual application latency requirement."],
    equations: [{ name: "Two-mode average current", expression: "I_avg = D·I_active + (1−D)·I_sleep", variables: "D: active duty fraction (0 to 1); I_active and I_sleep: mode currents (A).", validity: "Two operating modes with known current and time fractions; include transition energy for accurate budgets." }],
    pitfalls: ["A development board may consume far more current than the MCU chip because of LEDs, USB bridges and regulators.", "A sleep mode may disable a peripheral or memory domain needed after wake-up.", "Peak current can cause supply droop even when average current is small."],
    practice: [
      { question: "A device draws 20 mA for 10% of the time and 0.2 mA for 90%. Estimate average current.", solution: "I_avg = 0.10×20 + 0.90×0.2 = 2.18 mA." },
      { question: "Why should current be measured at the battery input as well as at the MCU rail?", solution: "The battery sees regulator losses and all board-level loads. MCU-rail current alone can omit substantial system consumption." }
    ],
    lab: "Measure current in active and supported sleep modes using an appropriate current-measurement method. Record board configuration, supply voltage, wake interval and any attached peripherals."
  },
  "crc-checksums": {
    whyItMatters: "Communication errors can silently corrupt sensor values, commands or firmware images. Error-detection codes provide evidence that received data matches the transmitted bit sequence.",
    assumptions: ["A checksum or CRC detects classes of accidental errors; it does not authenticate a sender.", "CRC results depend on polynomial, width, initial value, reflection and final XOR conventions.", "The same algorithm parameters must be used by sender and receiver."],
    reasoning: ["Define the protected message fields and exact byte order.", "Select a standard CRC variant with documented parameters.", "Test against known check values and include length, version and framing rules."],
    pitfalls: ["Two implementations both called CRC-16 may use different polynomials or initial values.", "A CRC does not prevent intentional tampering; use cryptographic authentication where required.", "A correct CRC cannot detect a message that was framed incorrectly before calculation."],
    practice: [
      { question: "Does a CRC prove that a command came from a trusted device?", solution: "No. A CRC detects many accidental transmission errors but is not a cryptographic message-authentication code." },
      { question: "Why must the CRC variant be fully specified rather than only saying 'CRC-16'?", solution: "Width alone is insufficient. Polynomial, initial register value, input/output reflection and final XOR affect the resulting checksum." }
    ],
    lab: "Use a documented CRC test vector from a standard implementation. Confirm the result, then change one message bit and observe the CRC mismatch."
  },
  "wcet-deadlines": {
    whyItMatters: "Hard real-time behaviour depends on bounded execution and response time under worst-case conditions, not on a fast demonstration run.",
    assumptions: ["The analysis must use a defined workload, hardware configuration and interference model.", "Measured maxima are evidence but do not automatically prove a worst-case execution-time bound.", "Interrupts, cache behaviour, bus contention and blocking must be included where relevant."],
    reasoning: ["Define the task's period, deadline, priority and execution demand.", "Bound computation, blocking and higher-priority interference.", "Verify the analytical model with target measurements and stress tests."],
    equations: [{ name: "Utilisation for independent periodic tasks", expression: "U = Σ(Cᵢ / Tᵢ)", variables: "Cᵢ: execution time of task i (s); Tᵢ: period of task i (s); U: dimensionless CPU utilisation.", validity: "A basic workload metric; schedulability depends on scheduling policy, deadlines, blocking and overhead." }],
    pitfalls: ["Utilisation below 100% does not guarantee every deadline is met.", "Averages hide rare long execution paths.", "Unbounded blocking can invalidate a timing guarantee."],
    practice: [
      { question: "Two periodic tasks use 2 ms every 10 ms and 3 ms every 20 ms. Find total utilisation.", solution: "U = 2/10 + 3/20 = 0.2 + 0.15 = 0.35, or 35%. This alone does not prove schedulability." },
      { question: "Why must interrupt execution be included in response-time analysis?", solution: "Interrupts consume processor time and can pre-empt tasks, delaying their completion and increasing response time." }
    ],
    lab: "Instrument task start and finish times with a hardware timer or GPIO trace. Run under representative worst-case communication and interrupt load, then compare measurements with the timing budget."
  },
  "watchdog-faults": {
    whyItMatters: "Embedded devices often operate unattended. Watchdogs, brownout detection and defined safe states help systems recover predictably from faults rather than remaining stuck.",
    assumptions: ["A watchdog detects a failure to service it within a configured interval; it does not identify every possible fault.", "Reset cause and recovery behaviour are MCU-specific.", "A safe state depends on the application hazard analysis and external hardware."],
    reasoning: ["Define what healthy system progress means, not merely whether the CPU is executing.", "Service the watchdog only after critical tasks have demonstrated progress.", "On reset, capture the cause and restore outputs to a documented safe condition."],
    pitfalls: ["Feeding a watchdog unconditionally from a fast loop can hide a stalled subsystem.", "A reset does not necessarily make external actuators safe unless hardware defaults are designed correctly.", "Brownout behaviour must be considered for non-volatile writes and peripheral state."],
    practice: [
      { question: "Why is feeding the watchdog from a timer ISR potentially misleading?", solution: "The ISR may continue running while the main application task is deadlocked. The watchdog would be serviced even though the system is not making useful progress." },
      { question: "What should firmware examine early after a reset?", solution: "The documented reset-cause flags, while accounting for how those flags are cleared and retained on the selected MCU." }
    ],
    lab: "In a simulator or a safe development-board example, observe the documented watchdog timeout and reset-cause reporting. Ensure outputs default to a harmless state and avoid deliberately stressing external loads."
  },
  "arduino-electrical-start": {
    whyItMatters: "Arduino boards simplify access to an MCU, but the board's USB interface, regulator, pin mapping and power path all impose limits that differ from the bare microcontroller.",
    assumptions: ["The exact board model and revision must be identified before applying pin or power specifications.", "Uno R3-style ATmega328P assumptions do not automatically apply to Uno R4, Nano, Mega or third-party boards.", "USB, VIN and 5 V rail limits depend on the board power-path design."],
    reasoning: ["Read the board schematic and pinout, not just a generic Arduino pin list.", "Identify the MCU supply domain, regulator path and logic voltage.", "Check total board current and per-pin limits from the exact board and MCU documentation."],
    pitfalls: ["Arduino is an ecosystem and board family, not one universal electrical specification.", "A pin's absolute maximum current is not a recommended continuous operating current.", "External power sources must not be connected in ways that back-feed the USB or regulator path."],
    practice: [
      { question: "Why must you identify whether a board is an Uno R3 or Uno R4 before using an ATmega328P register example?", solution: "The boards use different MCU architectures. Register names, pin mapping, peripherals and electrical specifications differ." },
      { question: "Why is a pin's absolute maximum current not a target operating current?", solution: "Absolute maximum ratings define stress limits, not normal operating guarantees. Reliable design uses recommended operating conditions and thermal/current budgets." }
    ],
    lab: "Identify the exact Arduino board revision. Locate its schematic, pinout and MCU datasheet; document the logic voltage, supported input power paths and recommended GPIO current limits before connecting peripherals."
  },
  "arduino-gpio-registers": {
    whyItMatters: "Arduino pin APIs hide port registers and board-specific mapping. Understanding both levels helps learners read libraries, diagnose timing and recognise when a register example is not portable.",
    assumptions: ["The direct register discussion applies only to the stated MCU family, such as ATmega328P on an Uno R3.", "Arduino digital pin numbers are logical identifiers and do not equal AVR port bit numbers in general.", "The core may reserve pins or alter peripheral configuration."],
    reasoning: ["Map the Arduino pin number to the MCU port and bit using the exact board variant definition.", "Identify DDRx, PORTx and PINx roles for the selected AVR device.", "Check whether timer, UART, SPI or I²C functions share the same pin before changing registers."],
    pitfalls: ["AVR register names do not apply to ESP32, STM32 or newer Arduino board architectures.", "Direct register writes can conflict with the Arduino core or a library.", "Read-modify-write on shared port registers can affect other pins if masks are incorrect."],
    practice: [
      { question: "On an ATmega328P, what is the conceptual role of DDRx compared with PORTx?", solution: "DDRx selects input or output direction for port bits. PORTx writes the output latch for outputs and controls pull-up enable for inputs, subject to the device's documented behaviour." },
      { question: "Why is digitalWrite(13, HIGH) not equivalent to writing bit 5 of every Arduino port?", solution: "Arduino pin numbering is mapped through board/core definitions. The physical port and bit depend on the exact board variant." }
    ],
    lab: "For an Uno R3 only, trace one logical digital pin through the official variant mapping to its ATmega328P port bit. Compare the API operation with the register description before attempting direct register control."
  },
  "arduino-adc-pwm": {
    whyItMatters: "The ATmega328P's ADC and timer peripherals are central to reading analogue sensors and generating periodic outputs. Their clock, resolution and pin mapping determine the real behaviour.",
    assumptions: ["The lesson is specifically about the ATmega328P implementation used on Uno R3-class hardware.", "ADC reference and clock configuration must be taken from the exact MCU datasheet and board design.", "PWM outputs are tied to specific timer channels and pins; not every digital pin supports hardware PWM."],
    reasoning: ["Identify which ADC channel and reference are selected.", "Check ADC clock and acquisition requirements against source impedance.", "For PWM, identify timer mode, prescaler, TOP value, compare output and pin mapping."],
    pitfalls: ["analogWrite is not a true analogue voltage output on the ATmega328P; it produces PWM on supported pins.", "The ADC's nominal 10-bit resolution is not the same as 10-bit accuracy.", "Timer configuration can interfere with functions that depend on the same timer."],
    practice: [
      { question: "How many output codes does the ATmega328P's 10-bit ADC provide?", solution: "2¹⁰ = 1024 codes, numbered 0 through 1023." },
      { question: "Why does a PWM output reading 50% duty not mean the pin is held at half the supply voltage?", solution: "The pin switches between low and high. The average voltage may be approximately half the rail for a resistive load and suitable filtering, but the instantaneous waveform remains digital." }
    ],
    lab: "Using an Uno R3 and a low-voltage sensor output within the documented ADC range, inspect ADC readings and a supported PWM output. Confirm the PWM frequency and duty cycle with an instrument rather than relying only on the API argument."
  },
  "esp32-gpio": {
    whyItMatters: "ESP32 GPIO routing and electrical restrictions vary across chip families. A pin that exists on one module may be reserved, input-only or involved in boot configuration on another.",
    assumptions: ["ESP32 family members and modules have different pin counts, strapping pins and peripheral matrices.", "The board schematic and exact chip datasheet take precedence over generic examples.", "GPIO voltage is not assumed to be 5 V tolerant."],
    reasoning: ["Identify the exact ESP32 chip and module marking.", "Cross-check the board pinout with the chip datasheet and module schematic.", "Check boot-strapping, flash/PSRAM, input-only and peripheral-routing constraints before assigning a pin."],
    pitfalls: ["ESP32 is a family, not one fixed pinout.", "A GPIO that works after boot may affect boot mode if externally driven during reset.", "Never assume a 5 V sensor output is safe for an ESP32 input."],
    practice: [
      { question: "Why can an ESP32 pin behave differently during reset than after firmware starts?", solution: "Some pins have boot-strapping or reset-state functions. External levels during reset can influence boot configuration before application firmware runs." },
      { question: "What must be checked before connecting a 5 V sensor output to an ESP32 GPIO?", solution: "The exact chip's input absolute maximum and recommended voltage limits. Use a suitable level-shifting or divider interface where required." }
    ],
    lab: "For the exact ESP32 DevKit/module in use, identify the chip revision and trace the board header labels to GPIO numbers. Mark strapping, flash-connected and input-only pins from the manufacturer's documentation before wiring."
  },
  "stm32-clock-tree": {
    whyItMatters: "STM32 peripheral timing depends on the clock tree. Incorrect assumptions about clock sources and prescalers lead to wrong UART baud rates, timer periods and ADC clocks.",
    assumptions: ["STM32 clock trees differ between families and series.", "The selected clock source must be stable and configured according to the reference manual.", "Peripheral bus prescaler and timer clock multiplication rules are device-specific."],
    reasoning: ["Start at the oscillator source and follow each PLL and prescaler stage.", "Calculate the clock at the specific peripheral bus and timer.", "Check maximum frequency and flash wait-state constraints for the selected voltage range."],
    pitfalls: ["SystemCoreClock does not automatically describe every peripheral clock.", "Timer clocks may differ from the associated APB clock under certain prescaler settings.", "Copying a clock configuration between STM32 families is unsafe."],
    practice: [
      { question: "Why can a timer clock differ from the CPU clock on STM32?", solution: "The timer may be connected to an APB bus with prescalers and family-specific timer clock rules. Follow the exact clock tree in the reference manual." },
      { question: "What must be checked when increasing SYSCLK?", solution: "The MCU's maximum frequency at the selected voltage/temperature, PLL limits, flash wait states, bus prescalers and peripheral limits." }
    ],
    lab: "For one exact STM32 part, redraw the clock path from oscillator through PLL and bus prescalers to a selected timer. Calculate the expected timer clock from the configured values."
  },
  "pico-architecture": {
    whyItMatters: "The RP2040 combines two Cortex-M0+ cores, programmable I/O state machines, DMA and a flexible bus fabric. Understanding the architecture helps choose hardware acceleration rather than overloading the CPU.",
    assumptions: ["RP2040 features and clock limits are taken from the RP2040 datasheet; the Pico board adds its own power and flash implementation.", "The two cores share addressable memory and peripherals, so shared-state coordination is required.", "PIO programs and DMA behaviour are configured using the documented SDK and hardware model."],
    reasoning: ["Separate CPU responsibilities from dedicated peripheral and PIO work.", "Identify shared resources and synchronization points between cores.", "Check memory, bus and DMA contention when analysing timing."],
    pitfalls: ["Two cores do not automatically double performance for a single sequential task.", "Shared variables need synchronization when accessed concurrently.", "PIO timing and pin mapping are configured resources, not unlimited independent hardware."],
    practice: [
      { question: "Why might a PIO state machine be better than a CPU loop for a precisely timed serial waveform?", solution: "PIO executes a small deterministic instruction sequence with hardware timing, reducing dependence on CPU scheduling and interrupt latency." },
      { question: "Why is a shared counter accessed by both RP2040 cores a concurrency problem?", solution: "The read-modify-write sequence can interleave. Use a suitable atomic operation, lock or ownership design." }
    ],
    lab: "Read the RP2040 block diagram and identify the CPUs, SRAM, DMA, PIO blocks and bus fabric. Trace which hardware block would perform a repetitive timing-sensitive task."
  },
  "nrf-ble": {
    whyItMatters: "Bluetooth Low Energy is a complete radio and application protocol stack. A product must manage discovery, connection parameters, data modelling, security and energy consumption.",
    assumptions: ["BLE capabilities depend on the Nordic SoC, controller, SoftDevice or Zephyr stack version.", "GATT services and characteristics define application-level data exchange; they do not by themselves guarantee application security.", "Radio performance depends on antenna, enclosure, environment and coexistence."],
    reasoning: ["Separate GAP roles and discovery/connection behaviour from GATT data organisation.", "Define characteristic UUIDs, units, permissions and update semantics.", "Select connection and advertising parameters based on latency, throughput and battery budget."],
    pitfalls: ["A successful connection does not mean every attribute is authenticated or encrypted.", "A BLE link's maximum theoretical data rate is not application throughput.", "Connection interval and advertising interval affect both energy and responsiveness."],
    practice: [
      { question: "What is the difference between a GATT service and a characteristic?", solution: "A service groups related functionality; a characteristic represents a specific data value or operation with properties and permissions." },
      { question: "Why might a battery sensor use a longer advertising interval?", solution: "It reduces radio activity and average energy use, at the cost of slower discovery by a central device." }
    ],
    lab: "Read the Nordic SDK documentation for one supported board and map a sample BLE service into GAP role, GATT service, characteristic, permissions and notification behaviour."
  }
};

function infer(lesson: Lesson): LessonEnrichment {
  const title = lesson.title;
  const isCircuit = /voltage|current|resistance|power|capacitor|inductor|resistor|electrical|multimeter|gpio|adc|pwm|diode|transistor|circuit|sensor|clock|timer|motor|analogue|analog/i.test(title);
  const isSoftware = /program|code|c\+\+|c language|firmware|register|volatile|memory|interrupt|pointer|compiler|linker|task|thread|scheduler|dma|state machine|boot|driver|debug|watchdog|exception|processor|pipeline|protocol|serial|device tree|linux|build/i.test(title);
  return {
    whyItMatters: lesson.application,
    assumptions: isCircuit
      ? ["Use the exact component and board datasheets for operating limits and pin characteristics.", "The first-order model neglects parasitics and tolerances unless they are explicitly included.", "All voltages and currents must be defined relative to a stated reference and direction."]
      : isSoftware
        ? ["The behaviour described is target- and toolchain-dependent; verify architecture and SDK versions.", "Concurrency, interrupts and peripheral side effects may invalidate a purely sequential software model.", "The example is a teaching model; check the exact MCU reference manual before register-level implementation."]
        : ["The explanation uses a simplified model to establish the main relationship.", "Implementation details vary by device family, revision and development environment.", "Validate the model against measurements and primary device documentation."],
    reasoning: [
      `Start by defining the system boundary for ${title.toLowerCase()}: what enters, what changes inside the system and what can be observed at the output.`,
      "List the known conditions, units, configuration and constraints before selecting an equation or implementation method.",
      "Trace the cause-and-effect path one stage at a time, then compare the predicted behaviour with a measurement or documented device response."
    ],
    equations: [],
    pitfalls: [
      "Do not treat a simplified teaching model as a complete datasheet specification.",
      "Do not transfer pin numbers, register addresses, clock assumptions or electrical limits between different board families.",
      "Do not accept a result without checking units, boundary conditions and whether the physical behaviour is plausible."
    ],
    practice: [
      { question: `Explain the mechanism behind ${title.toLowerCase()} without repeating the chapter definition.`, solution: `A strong explanation should connect the initiating condition to the internal mechanism and then to an observable result. Use the chapter's concept and theory sections to identify each link.` },
      { question: `What parameter or operating condition would most strongly change the behaviour of ${title.toLowerCase()}? Predict the direction of change and justify it.`, solution: `Identify the governing relationship in the theory section, hold other variables constant, and explain how changing the selected parameter affects the result. State any assumptions that make the prediction valid.` },
      { question: `Name one device-specific fact you must verify before applying this topic to a real board.`, solution: `Check the exact part's datasheet, reference manual, board schematic or SDK documentation. Examples include pin mapping, voltage range, register access semantics, clock source and peripheral capability.` }
    ],
    lab: `Create a one-page engineering investigation for ${title.toLowerCase()}. State the objective, exact board and component, documented limits, predicted result, measurement method, observed result and explanation of any difference. Use only a documented low-voltage setup and do not connect unknown loads or signals.`
  };
}

export function getLessonEnrichment(lesson: Lesson): LessonEnrichment {
  const base = infer(lesson);
  const pack = packs[lesson.id];
  if (!pack) return base;
  return {
    ...base,
    ...pack,
    assumptions: pack.assumptions ?? base.assumptions,
    reasoning: pack.reasoning ?? base.reasoning,
    equations: pack.equations ?? base.equations,
    pitfalls: pack.pitfalls ?? base.pitfalls,
    practice: pack.practice ?? base.practice,
    lab: pack.lab ?? base.lab,
    whyItMatters: pack.whyItMatters ?? base.whyItMatters
  };
}

export const enrichedLessonCount = (ids: string[]) => ids.filter(id => Boolean(packs[id])).length;
