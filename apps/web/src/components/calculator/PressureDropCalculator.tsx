'use client';

import React, { useState, useMemo } from 'react';
import {
  Sigma,
  Check,
  ChevronDown,
  X,
  Pipette,
  CircleDot,
  FlaskConical,
  Gauge,
  SlidersHorizontal,
} from 'lucide-react';

// Unit Definitions
export type FlowUnit = 'm^3/s' | 'm^3/min' | 'lpm';
export type DiameterUnit = 'mm' | 'cm' | 'm';
export type PressureDropUnit = 'Pa' | 'kPa' | 'bar';

const UNIT_DISPLAY: Record<string, string> = {
  'm^3/s': 'm³/s',
  'm^3/min': 'm³/min',
  lpm: 'lpm',
  mm: 'mm',
  cm: 'cm',
  m: 'm',
  Pa: 'Pa',
  kPa: 'kPa',
  bar: 'bar',
};

// Conversions to base units (Formula uses: Q in LPM, d in mm, Delta P in kPa)
function flowToLpm(val: number, unit: FlowUnit): number {
  if (unit === 'm^3/s') return val * 60000;
  if (unit === 'm^3/min') return val * 1000;
  return val; // 'lpm'
}

function diamToMm(val: number, unit: DiameterUnit): number {
  if (unit === 'm') return val * 1000;
  if (unit === 'cm') return val * 10;
  return val; // 'mm'
}

function pressureFromKpa(valKpa: number, unit: PressureDropUnit): number {
  if (unit === 'bar') return valKpa / 100;
  if (unit === 'Pa') return valKpa * 1000;
  return valKpa; // 'kPa'
}

function formatResult(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val) || !isFinite(val) || val <= 0) {
    return '';
  }
  let str: string;
  if (val >= 1000) str = val.toFixed(1);
  else if (val >= 100) str = val.toFixed(2);
  else if (val >= 1) str = val.toFixed(3);
  else str = val.toFixed(4);

  if (str.includes('.')) {
    str = str.replace(/\.?0+$/, '');
  }
  return str;
}

interface UnitDropdownProps<T extends string> {
  currentUnit: T;
  options: T[];
  onSelect: (newUnit: T) => void;
}

function UnitDropdown<T extends string>({ currentUnit, options, onSelect }: UnitDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 min-w-[76px] sm:min-w-[84px] px-2.5 bg-white hover:bg-neutral-50 text-[#0A0A0A] text-[12.5px] font-medium border border-black/15 hover:border-black/35 transition-colors flex items-center justify-between gap-1.5 cursor-pointer select-none rounded-[4px]"
        title="Click to change unit"
      >
        <span className="whitespace-nowrap">{UNIT_DISPLAY[currentUnit] || currentUnit}</span>
        <ChevronDown className="w-3 h-3 text-[#71717A] shrink-0" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 top-full mt-1 w-full min-w-full bg-white border border-black/15 shadow-lg z-50 py-1 rounded-[4px] overflow-hidden">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onSelect(opt);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 text-[12.5px] transition-colors flex items-center justify-between gap-1.5 cursor-pointer ${
                  opt === currentUnit
                    ? 'bg-black/[0.06] font-medium text-[#0A0A0A]'
                    : 'text-[#52525B] hover:bg-black/[0.04] hover:text-[#0A0A0A]'
                }`}
              >
                <span className="whitespace-nowrap">{UNIT_DISPLAY[opt] || opt}</span>
                {opt === currentUnit && (
                  <Check className="w-3.5 h-3.5 text-[#0033FF] stroke-[2.5] shrink-0" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function PressureDropCalculator() {
  const [flowStr, setFlowStr] = useState('');
  const [flowUnit, setFlowUnit] = useState<FlowUnit>('lpm');

  const [diamStr, setDiamStr] = useState('');
  const [diamUnit, setDiamUnit] = useState<DiameterUnit>('mm');

  const [coeffStr, setCoeffStr] = useState('');
  const [sgStr, setSgStr] = useState('');

  const [resultUnit, setResultUnit] = useState<PressureDropUnit>('kPa');
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // -------------------------------------------------------------
  // Calculation:
  // Delta P = [ Q / (0.021275 * pi * K * d^2) ]^2 * S_g
  // Where Q is in LPM, d is in mm, Delta P is in kPa
  // -------------------------------------------------------------
  const deltaPKpa = useMemo(() => {
    const qNum = parseFloat(flowStr);
    const dNum = parseFloat(diamStr);
    const kNum = parseFloat(coeffStr);
    const sgNum = parseFloat(sgStr);

    if (
      isNaN(qNum) ||
      qNum <= 0 ||
      isNaN(dNum) ||
      dNum <= 0 ||
      isNaN(kNum) ||
      kNum <= 0 ||
      isNaN(sgNum) ||
      sgNum <= 0
    ) {
      return null;
    }

    const Q_lpm = flowToLpm(qNum, flowUnit);
    const d_mm = diamToMm(dNum, diamUnit);
    const K = kNum;
    const Sg = sgNum;

    const denominator = 0.021275 * Math.PI * K * (d_mm * d_mm);
    if (denominator <= 0) return null;

    const bracket = Q_lpm / denominator;
    const resultKpa = bracket * bracket * Sg;
    return resultKpa;
  }, [flowStr, flowUnit, diamStr, diamUnit, coeffStr, sgStr]);

  const pressureDropFormatted =
    deltaPKpa !== null ? formatResult(pressureFromKpa(deltaPKpa, resultUnit)) : '';

  // Reset
  const handleReset = () => {
    setFlowStr('');
    setDiamStr('');
    setCoeffStr('');
    setSgStr('');
    setCopySuccess(false);
  };

  // Copy Summary
  const handleCopy = () => {
    const text = [
      'HYDRAULIC PRESSURE DROP CALCULATION',
      '-----------------------------------',
      `Flow rate: ${flowStr || '-'} ${UNIT_DISPLAY[flowUnit]}`,
      `Diameter: ${diamStr || '-'} ${UNIT_DISPLAY[diamUnit]}`,
      `Orifice flow coefficient: ${coeffStr || '-'}`,
      `Specific gravity of fluid: ${sgStr || '-'}`,
      '-----------------------------------',
      `Calculated Pressure drop: ${pressureDropFormatted || '-'} ${UNIT_DISPLAY[resultUnit]}`,
    ].join('\n');

    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-white border border-black/15 rounded-[4px] font-geom select-none overflow-hidden transition-colors text-left">
      {/* Top Header Strip with Sigma Formula Button (Left aligned matching subsection modules) */}
      <div className="relative px-4 sm:px-6 py-2.5 sm:py-3 bg-[#FAFAFA] border-b border-black/15 flex items-center justify-start z-20">
        <button
          type="button"
          onClick={() => setShowFormulaModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] text-[12.5px] sm:text-[13px] font-medium border border-black/15 hover:border-black/35 transition-colors cursor-pointer rounded-[4px]"
          title="View formulas breakdown"
        >
          <Sigma className="w-3.5 h-3.5 text-[#52525B]" />
          <span>Formula Sheet</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 1. INPUTS SECTION                                              */}
      {/* ============================================================== */}
      <div>
        {/* Input 1: Flow rate */}
        <div className="px-4 sm:px-6 py-3 border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-[140px] sm:min-w-[180px]">
            <Pipette className="w-4 h-4 sm:w-5 sm:h-5 text-[#52525B] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">Flow rate</span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end max-w-xs sm:max-w-sm">
            <input
              type="number"
              step="any"
              placeholder="0"
              value={flowStr}
              onChange={(e) => setFlowStr(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-black/15 hover:border-black/35 text-right tabular-nums text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] focus:outline-none transition-colors rounded-[4px]"
            />
            <UnitDropdown
              currentUnit={flowUnit}
              options={['m^3/s', 'm^3/min', 'lpm']}
              onSelect={setFlowUnit}
            />
          </div>
        </div>

        {/* Input 2: Diameter */}
        <div className="px-4 sm:px-6 py-3 border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-[140px] sm:min-w-[180px]">
            <CircleDot className="w-4 h-4 sm:w-5 sm:h-5 text-[#52525B] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">Diameter</span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end max-w-xs sm:max-w-sm">
            <input
              type="number"
              step="any"
              placeholder="0"
              value={diamStr}
              onChange={(e) => setDiamStr(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-black/15 hover:border-black/35 text-right tabular-nums text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] focus:outline-none transition-colors rounded-[4px]"
            />
            <UnitDropdown
              currentUnit={diamUnit}
              options={['mm', 'cm', 'm']}
              onSelect={setDiamUnit}
            />
          </div>
        </div>

        {/* Input 3: Orifice flow coefficient (Dimensionless) */}
        <div className="px-4 sm:px-6 py-3 border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-[140px] sm:min-w-[180px]">
            <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5 text-[#52525B] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">
              Orifice flow coefficient
            </span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end max-w-xs sm:max-w-sm">
            <input
              type="number"
              step="any"
              placeholder="e.g. 0.62"
              value={coeffStr}
              onChange={(e) => setCoeffStr(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-black/15 hover:border-black/35 text-right tabular-nums text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] focus:outline-none transition-colors rounded-[4px]"
            />
            <div className="w-[70px] sm:w-[76px] shrink-0" />
          </div>
        </div>

        {/* Input 4: Specific gravity of fluid (Dimensionless) */}
        <div className="px-4 sm:px-6 py-3 border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-[140px] sm:min-w-[180px]">
            <FlaskConical className="w-4 h-4 sm:w-5 sm:h-5 text-[#52525B] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">
              Specific gravity of fluid
            </span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end max-w-xs sm:max-w-sm">
            <input
              type="number"
              step="any"
              placeholder="e.g. 0.87"
              value={sgStr}
              onChange={(e) => setSgStr(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-black/15 hover:border-black/35 text-right tabular-nums text-[14px] font-medium text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0033FF] focus:outline-none transition-colors rounded-[4px]"
            />
            <div className="w-[70px] sm:w-[76px] shrink-0" />
          </div>
        </div>

        {/* Output: Pressure drop */}
        <div className="px-4 sm:px-6 py-4 bg-[#FAFAFA] border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-[140px] sm:min-w-[180px]">
            <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-[#52525B] shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#0A0A0A]">Pressure drop</span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end max-w-xs sm:max-w-sm">
            <div className="w-full h-10 px-3 bg-[#FAFAFA] border border-black/10 flex items-center justify-end tabular-nums text-[14px] font-medium text-[#0A0A0A] rounded-[4px]">
              {pressureDropFormatted}
            </div>
            <UnitDropdown
              currentUnit={resultUnit}
              options={['Pa', 'kPa', 'bar']}
              onSelect={setResultUnit}
            />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. BOTTOM ACTIONS (Copy, Reset)                                */}
      {/* ============================================================== */}
      <div className="p-4 sm:px-6 sm:py-5 grid grid-cols-2 gap-3 bg-[#FAFAFA] border-t border-black/10">
        <button
          type="button"
          onClick={handleCopy}
          className="h-9 sm:h-10 px-4 sm:px-5 bg-[#0A0A0A] text-white hover:bg-neutral-800 active:bg-neutral-900 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] flex items-center justify-center gap-1.5 transition-colors select-none cursor-pointer"
        >
          <span>{copySuccess ? 'Copied!' : 'Copy'} &rarr;</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="h-9 sm:h-10 px-4 sm:px-5 bg-white hover:bg-neutral-50 active:bg-neutral-100 text-[#0A0A0A] border border-black/15 hover:border-black/35 font-medium text-[13px] sm:text-[13.5px] rounded-[5px] flex items-center justify-center gap-1.5 transition-colors select-none cursor-pointer"
        >
          <span>Reset &rarr;</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 3. FORMULA MODAL DIALOG                                        */}
      {/* ============================================================== */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] select-none">
          <div className="w-full max-w-lg bg-white border border-black/15 shadow-2xl rounded-[6px] overflow-hidden max-h-[90vh] flex flex-col text-[#0A0A0A] font-geom">
            {/* Modal Header */}
            <div className="bg-[#FAFAFA] text-[#0A0A0A] px-5 py-4 flex items-center justify-between border-b border-black/15">
              <h3 className="text-sm sm:text-base font-medium text-[#0A0A0A]">
                Pressure drop formula
              </h3>
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="text-[#71717A] hover:text-[#0A0A0A] hover:bg-black/[0.05] p-1.5 rounded-[4px] transition-colors cursor-pointer"
                aria-label="Close formula modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content (Matching Image 2) */}
            <div className="p-6 overflow-y-auto space-y-6 text-center">
              <div className="flex justify-center text-[#52525B]">
                <Gauge className="w-12 h-12 stroke-[1.5]" />
              </div>

              {/* Formula */}
              <div className="inline-flex items-center gap-3 font-serif text-lg sm:text-2xl text-[#0A0A0A]">
                <span className="italic font-bold">ΔP</span>
                <span>=</span>
                <span className="text-2xl sm:text-3xl font-light">[</span>
                <div className="inline-flex flex-col items-center">
                  <span className="border-b-[1.5px] border-[#0A0A0A] px-4 pb-0.5 italic">Q</span>
                  <span className="pt-1 text-xs sm:text-sm font-medium">0.021275 π K d²</span>
                </div>
                <span className="text-2xl sm:text-3xl font-light">]²</span>
                <span>×</span>
                <span className="italic font-serif">
                  S<sub>g</sub>
                </span>
              </div>

              {/* Legend */}
              <div className="pt-6 border-t border-black/15 text-xs sm:text-sm text-[#52525B] space-y-1.5 text-center">
                <p>
                  <span className="font-bold text-[#0A0A0A]">Q</span> = Flow rate;&nbsp;
                  <span className="font-bold text-[#0A0A0A]">K</span> = Orifice flow coefficient;
                </p>
                <p>
                  <span className="font-bold text-[#0A0A0A]">d</span> = Diameter;&nbsp;
                  <span className="font-bold text-[#0A0A0A]">
                    S<sub>g</sub>
                  </span>{' '}
                  = Specific gravity of fluid
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:px-5 sm:py-3 bg-[#FAFAFA] border-t border-black/15 flex justify-end">
              <button
                type="button"
                onClick={() => setShowFormulaModal(false)}
                className="px-4 py-1.5 bg-[#0A0A0A] hover:bg-neutral-800 active:bg-neutral-900 text-white font-medium text-[12.5px] rounded-[5px] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
