import { useState } from 'react';
import { Cpu, HardDrive, Monitor, MemoryStick, Wifi } from 'lucide-react';

type SpecTab = 'overview' | 'display' | 'storage';

interface SpecEntry {
  label: string;
  value: string;
  detail?: string;
}

const OVERVIEW_SPECS: SpecEntry[] = [
  {
    label: 'System Model',
    value: 'Lenovo 10MAS3SE00',
    detail: 'BIOS M16KT66A (UEFI)',
  },
  {
    label: 'Processor (CPU)',
    value: 'Intel Core i5-7400',
    detail: '3.00 GHz · 4 Cores',
  },
  {
    label: 'Memory (RAM)',
    value: '16 GB RAM',
    detail: '16,384 MB Installed · 16,290 MB Usable',
  },
  {
    label: 'Graphics (GPU)',
    value: 'Intel HD Graphics 630',
    detail: 'Integrated · 8,273 MB Total Shared',
  },
  {
    label: 'Operating System',
    value: 'Windows 11 Pro 64-bit',
    detail: 'Build 22631 · DirectX 12',
  },
  {
    label: 'Display',
    value: 'Lenovo T24i-10',
    detail: '1920 × 1080 @ 60 Hz (DisplayPort)',
  },
];

const DISPLAY_SPECS: SpecEntry[] = [
  {
    label: 'Graphics Adapter',
    value: 'Intel(R) HD Graphics 630',
    detail: 'Integrated GPU · WDDM 3.1',
  },
  {
    label: 'Dedicated VRAM',
    value: '128 MB',
    detail: '8,145 MB Shared System Memory',
  },
  {
    label: 'Feature Levels',
    value: 'DirectX 12_1 down to 9_1',
    detail: 'DDI Version 12 · Hardware Video Accel',
  },
  {
    label: 'Driver Version',
    value: '31.0.101.2115',
    detail: 'Intel Corporation · WHQL Signed',
  },
  {
    label: 'Monitor Model',
    value: 'Lenovo T24i-10 (LEN61A6)',
    detail: '1920 × 1080 Native · 32-bit Color',
  },
  {
    label: 'Output Connection',
    value: 'DisplayPort External',
    detail: '60 Hz Refresh Rate · SDR',
  },
];

const STORAGE_SPECS: SpecEntry[] = [
  {
    label: 'Primary SSD (C: & D:)',
    value: 'Samsung MZVLB512HAJQ-000L7',
    detail: 'NVMe SSD · C: 247.2 GB (140.4 GB free) · D: 240.9 GB (56.7 GB free)',
  },
  {
    label: 'Secondary HDD (H:)',
    value: 'Toshiba DT01ACA050',
    detail: 'SATA HDD · 476.9 GB (443.0 GB free)',
  },
  {
    label: 'Audio',
    value: 'Speakers (Realtek Audio)',
    detail: 'Driver 6.0.10010.1',
  },
  {
    label: 'Ethernet',
    value: 'Realtek PCIe GbE Controller',
    detail: 'Wired Gigabit LAN',
  },
  {
    label: 'Wireless',
    value: 'Qualcomm Atheros AR9287',
    detail: 'PCIe Wi-Fi Network Adapter',
  },
  {
    label: 'Peripherals',
    value: 'USB Keyboard & Mouse',
    detail: 'Standard HID Input Devices',
  },
];

const HIGHLIGHTS = [
  { icon: Cpu, title: 'Intel Core i5-7400', subtitle: '4 Cores · 3.00 GHz' },
  { icon: MemoryStick, title: '16 GB RAM', subtitle: 'Smooth multitasking' },
  { icon: Monitor, title: 'Intel HD 630', subtitle: '1080p 60Hz · DX12' },
  { icon: HardDrive, title: 'Samsung NVMe + HDD', subtitle: '1 TB total storage' },
];

export function SetupSpecsSection() {
  const [activeTab, setActiveTab] = useState<SpecTab>('overview');

  const rows =
    activeTab === 'overview'
      ? OVERVIEW_SPECS
      : activeTab === 'display'
        ? DISPLAY_SPECS
        : STORAGE_SPECS;

  return (
    <section
      id="specs"
      className="border-b border-blue-200/10 bg-[#081121]"
    >
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-blue-300/90">
              Setup &amp; PC Specifications
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              HasaanXP Setup Specs
            </h2>
            <p className="mt-2 max-w-2xl text-base text-[#B4C4DE]">
              The exact PC used to record and test games on the channel — pulled from a clean DxDiag report so you can compare performance with your own setup.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="PC specification tabs"
            className="flex flex-wrap items-center gap-2 shrink-0"
          >
            {(
              [
                ['overview', 'Overview'],
                ['display', 'Display & GPU'],
                ['storage', 'Storage & I/O'],
              ] as const
            ).map(([id, label]) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                    active
                      ? 'bg-white text-[#060B16]'
                      : 'border border-blue-200/12 bg-[#0B1528] text-[#B4C4DE] hover:border-blue-300/30 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-column headline hardware summary */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="rounded-3xl border border-blue-200/12 bg-[#0B1528] p-5"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-lg font-semibold text-white">
                {title}
              </p>
              <p className="mt-1 text-sm text-[#94ADCF]">{subtitle}</p>
            </div>
          ))}
        </div>

        {/* Tabbed specs table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-blue-200/12 bg-[#0B1528]">
          <div className="divide-y divide-blue-200/10">
            {rows.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center sm:gap-6"
              >
                <span className="text-sm font-medium text-[#8FA8CF] sm:w-52 sm:shrink-0">
                  {spec.label}
                </span>
                <div className="flex flex-1 flex-col sm:items-end sm:text-right">
                  <span className="text-sm font-semibold text-white">
                    {spec.value}
                  </span>
                  {spec.detail && (
                    <span className="mt-0.5 text-xs text-[#94ADCF]">
                      {spec.detail}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-200/10 bg-[#060B16]/45 px-6 py-3.5 text-xs text-[#8FA8CF]">
            <span className="inline-flex items-center gap-2">
              <Wifi className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
              <span>Machine: HASAANXP · Lenovo 10MAS3SE00</span>
            </span>
            <span className="font-mono tabular-nums">
              DirectX 12 · Windows 11 Pro (22631)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
