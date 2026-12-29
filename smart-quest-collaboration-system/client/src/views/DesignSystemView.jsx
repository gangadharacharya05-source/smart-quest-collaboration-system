import React, { useState } from 'react';
import {
  Palette,
  Type,
  Layout,
  Component,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  Sword,
  Shield,
  Crown,
  Search,
  Mail,
  Send,
  Trash2,
  ExternalLink,
  ChevronRight,
  Eye,
  Info,
  Maximize2,
  Lock,
  Layers,
  ArrowRight,
  RefreshCw,
  Sun,
  Moon,
  Clock,
  Zap,
} from 'lucide-react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Input,
  Textarea,
  Select,
  ToggleSwitch,
  Modal,
  Dropdown,
  DropdownHeader,
  DropdownItem,
  DropdownDivider,
  Skeleton,
  QuestCardSkeleton,
  LoadingState,
  EmptyState,
  ErrorState,
  Alert,
  ThemeToggle,
} from '../components/ui';
import { useTheme } from '../context/ThemeContext';

export function DesignSystemView({ onReturnToBoard }) {
  const { theme, toggleTheme, isDark } = useTheme();

  // Active section tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'colors' | 'typography' | 'components' | 'states' | 'tokens'

  // Interactive Playground states
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoToggle, setDemoToggle] = useState(true);
  const [demoInput, setDemoInput] = useState('');
  const [demoInputError, setDemoInputError] = useState(false);
  const [copiedHex, setCopiedHex] = useState(null);

  const copyToClipboard = (hex) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const COLOR_PALETTES = [
    {
      name: 'Brand Indigo',
      role: 'Primary action, focal points, links',
      shades: [
        { name: 'Indigo 50', hex: '#EEF2FF', dark: false },
        { name: 'Indigo 100', hex: '#E0E7FF', dark: false },
        { name: 'Indigo 400', hex: '#818CF8', dark: true },
        { name: 'Indigo 500', hex: '#6366F1', dark: true },
        { name: 'Indigo 600', hex: '#4F46E5', dark: true },
        { name: 'Indigo 900', hex: '#312E81', dark: true },
      ],
    },
    {
      name: 'Guild Gold (RPG Mythic)',
      role: 'XP rewards, achievements, Guild Master authority, milestones',
      shades: [
        { name: 'Amber 50', hex: '#FFFBEB', dark: false },
        { name: 'Amber 200', hex: '#FDE68A', dark: false },
        { name: 'Amber 400', hex: '#FBBF24', dark: false },
        { name: 'Amber 500', hex: '#F59E0B', dark: true },
        { name: 'Amber 600', hex: '#D97706', dark: true },
        { name: 'Amber 800', hex: '#92400E', dark: true },
      ],
    },
    {
      name: 'Honoured Emerald',
      role: 'Completed quests, positive confirmation, online presence',
      shades: [
        { name: 'Emerald 50', hex: '#ECFDF5', dark: false },
        { name: 'Emerald 100', hex: '#D1FAE5', dark: false },
        { name: 'Emerald 500', hex: '#10B981', dark: true },
        { name: 'Emerald 600', hex: '#059669', dark: true },
      ],
    },
    {
      name: 'Urgent Rose',
      role: 'Imminent deadlines, conflict errors, danger, destructive actions',
      shades: [
        { name: 'Rose 50', hex: '#FFF1F2', dark: false },
        { name: 'Rose 100', hex: '#FFE4E6', dark: false },
        { name: 'Rose 500', hex: '#F43F5E', dark: true },
        { name: 'Rose 600', hex: '#E11D48', dark: true },
      ],
    },
    {
      name: 'Discovery Sky',
      role: 'Available bounties, open tasks, unassigned backlog',
      shades: [
        { name: 'Sky 50', hex: '#F0F9FF', dark: false },
        { name: 'Sky 100', hex: '#E0F2FE', dark: false },
        { name: 'Sky 500', hex: '#0EA5E9', dark: true },
        { name: 'Sky 600', hex: '#0284C7', dark: true },
      ],
    },
    {
      name: 'Arcane Purple',
      role: 'Level rankings, special quest buffs, WebRTC channels',
      shades: [
        { name: 'Purple 50', hex: '#FAF5FF', dark: false },
        { name: 'Purple 100', hex: '#F3E8FF', dark: false },
        { name: 'Purple 500', hex: '#A855F7', dark: true },
        { name: 'Purple 600', hex: '#9333EA', dark: true },
      ],
    },
    {
      name: 'Neutral Slate (Light & Dark Surfaces)',
      role: 'Base backgrounds, cards, typography, micro-borders',
      shades: [
        { name: 'Slate 50 (Light BG)', hex: '#F8FAFC', dark: false },
        { name: 'Slate 100 (Rail BG)', hex: '#F1F5F9', dark: false },
        { name: 'Slate 200 (Border)', hex: '#E2E8F0', dark: false },
        { name: 'Slate 800 (Dark Border)', hex: '#1E293B', dark: true },
        { name: 'Slate 900 (Dark Card)', hex: '#0F172A', dark: true },
        { name: 'Dark Base (#080C14)', hex: '#080C14', dark: true },
      ],
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-[#080C14]">
      {/* 1. Header Toolbar */}
      <header className="px-6 py-4 bg-white dark:bg-[#0A0D15] border-b border-slate-200/80 dark:border-slate-800 shrink-0 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 dark:bg-indigo-500/20 text-white dark:text-indigo-400 border border-indigo-700/30 flex items-center justify-center shadow-xs">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-cinzel font-bold text-slate-900 dark:text-slate-100 tracking-wide">
                Smart Quest Design System
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 font-mono text-[10px] font-semibold">
                v2.0 Spec
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Modern SaaS + RPG Hybrid UI specification, tokens, and reusable component library
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle showLabel size="md" />

          {onReturnToBoard && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={Sword}
              onClick={onReturnToBoard}
            >
              Back to Board
            </Button>
          )}
        </div>
      </header>

      {/* 2. Navigation Pills */}
      <div className="px-6 py-2.5 bg-white/70 dark:bg-[#0A0D15]/70 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0 flex items-center gap-1.5 overflow-x-auto text-xs">
        {[
          { id: 'overview', label: 'Overview & Principles', icon: Layout },
          { id: 'colors', label: 'Color Palette', icon: Palette },
          { id: 'typography', label: 'Typography Hierarchy', icon: Type },
          { id: 'components', label: 'Component Library', icon: Component },
          { id: 'states', label: 'States & Feedback', icon: Sliders },
          { id: 'tokens', label: 'Layout & Radii Tokens', icon: Layers },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <TabIcon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 max-w-7xl w-full mx-auto">
        {/* ========================================================================= */}
        {/* SECTION 1: OVERVIEW & CORE PRINCIPLES */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Hero Card */}
            <Card className="bg-gradient-to-br from-indigo-900/10 via-amber-500/5 to-transparent border-indigo-200/60 dark:border-indigo-900/50">
              <CardContent className="p-6 md:p-8">
                <div className="max-w-2xl space-y-3">
                  <Badge variant="gold" dot pulse mono>
                    DESIGN SYSTEM 2.0
                  </Badge>
                  <h2 className="text-2xl font-cinzel font-bold text-slate-900 dark:text-slate-100 tracking-wide">
                    Modern SaaS Meets Fantasy Guild Productivity
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    The Smart Quest design system balances the crisp clarity, dense information hierarchy,
                    and micro-borders of modern productivity tools (like Linear and Notion) with the
                    rewarding gamification of a fantasy adventurer guild.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={ArrowRight}
                      onClick={() => setActiveTab('components')}
                    >
                      Explore Components
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('colors')}
                    >
                      View Color Palettes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Core Principles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-5 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                    No Gaming Clutter
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Subtle hairline borders, restrained shadows, zero neon glow gradients, and clean whitespace.
                    Gamification is expressed through typographic accents and clear progress metrics.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Sun className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                    High Contrast Dual Themes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Designed from the ground up for both Light Mode (<code className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">#F8FAFC</code>)
                    and Dark Mode (<code className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">#080C14</code>) with WCAG AAA accessibility.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Shield className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                    Optimistic & Accessible
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Accessible focus rings, keyboard shortcuts (<kbd className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 rounded border">Esc</kbd>, <kbd className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 rounded border">[</kbd>),
                    clear error banners with retry triggers, and instant optimistic feedback.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 2: COLOR PALETTE */}
        {/* ========================================================================= */}
        {activeTab === 'colors' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-cinzel font-bold text-slate-900 dark:text-slate-100">
                  Semantic Color Palettes
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any swatch to copy its hexadecimal token code to clipboard.
                </p>
              </div>
              {copiedHex && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-medium animate-in fade-in">
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied {copiedHex}!</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {COLOR_PALETTES.map((palette) => (
                <Card key={palette.name}>
                  <CardHeader>
                    <div>
                      <CardTitle>{palette.name}</CardTitle>
                      <CardDescription>{palette.role}</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {palette.shades.map((shade) => (
                        <div
                          key={shade.hex}
                          onClick={() => copyToClipboard(shade.hex)}
                          className="group cursor-pointer rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs hover:border-indigo-500 transition-all"
                        >
                          <div
                            className="h-12 w-full flex items-center justify-center transition-transform group-hover:scale-105"
                            style={{ backgroundColor: shade.hex }}
                          >
                            <Copy
                              className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity ${
                                shade.dark ? 'text-white' : 'text-slate-900'
                              }`}
                            />
                          </div>
                          <div className="p-2 bg-white dark:bg-[#0A0D15] text-[11px]">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {shade.name}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                              {shade.hex}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 3: TYPOGRAPHY HIERARCHY */}
        {/* ========================================================================= */}
        {activeTab === 'typography' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg font-cinzel font-bold text-slate-900 dark:text-slate-100">
                Typography Scale & Font Families
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Three consistent typefaces are used with clear structural roles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-5 space-y-2">
                  <Badge variant="gold" mono>
                    HEADINGS & TITLES
                  </Badge>
                  <h3 className="font-cinzel text-xl font-bold text-slate-900 dark:text-slate-100">
                    Cinzel Serif
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Used strictly for major brand headers, section titles, and modal headers. Imparts the
                    heroic mythic fantasy guild ambiance.
                  </p>
                  <div className="pt-2 font-cinzel font-bold text-sm text-amber-600 dark:text-amber-400">
                    ABCDEFGHIJKLMNOPQRSTUVWXYZ
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-2">
                  <Badge variant="indigo" mono>
                    BODY & INTERFACE
                  </Badge>
                  <h3 className="font-sans text-xl font-bold text-slate-900 dark:text-slate-100">
                    Inter Sans
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Used for all primary application text, navigation labels, descriptions, forms, buttons,
                    and tables for pristine readability at micro sizes.
                  </p>
                  <div className="pt-2 font-sans text-sm text-slate-700 dark:text-slate-300">
                    The quick brown fox jumps over the lazy dog.
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-2">
                  <Badge variant="purple" mono>
                    CODE, XP & METRICS
                  </Badge>
                  <h3 className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100">
                    JetBrains Mono
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Used for numeric XP values, socket latencies, version pills, quest status codes, and
                    developer timestamps.
                  </p>
                  <div className="pt-2 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                    1,250 XP | OCC_VERSION: 4 | 24ms
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Spec Scale Table */}
            <Card>
              <CardHeader>
                <CardTitle>Typographic Hierarchy Spec</CardTitle>
                <CardDescription>Tailwind utility classes and font-size mapping</CardDescription>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200/80 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Element / Level</th>
                      <th className="px-5 py-3 font-medium">Font & Size</th>
                      <th className="px-5 py-3 font-medium">Tailwind Class</th>
                      <th className="px-5 py-3 font-medium">Sample Preview</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <tr>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Page Title (H1)
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">Cinzel 24px (1.5rem)</td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-indigo-500">
                        text-2xl font-cinzel font-bold
                      </td>
                      <td className="px-5 py-3.5 font-cinzel font-bold text-lg text-slate-900 dark:text-slate-100">
                        Adventurer Quest Board
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Section Header (H2)
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">Cinzel 18px (1.125rem)</td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-indigo-500">
                        text-lg font-cinzel font-bold
                      </td>
                      <td className="px-5 py-3.5 font-cinzel font-bold text-base text-slate-900 dark:text-slate-100">
                        Active Bounties & Sprints
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Card Title (H3)
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">Inter 14px (0.875rem)</td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-indigo-500">
                        text-sm font-semibold
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-sm text-slate-900 dark:text-slate-100">
                        Refactor Concurrency Engine
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Body Text
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">Inter 13px (0.8125rem)</td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-indigo-500">
                        text-xs leading-relaxed
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        Provides optimistic locking to prevent simultaneous claims.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Micro Meta & XP
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">JetBrains Mono 10px</td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-indigo-500">
                        font-mono text-[10px] font-bold
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-amber-600 dark:text-amber-400 font-bold">
                        +500 XP / LEVEL 4
                      </td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 4: COMPONENT LIBRARY */}
        {/* ========================================================================= */}
        {activeTab === 'components' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg font-cinzel font-bold text-slate-900 dark:text-slate-100">
                Interactive Component Library
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live interactive showcase of reusable components. Test buttons, toggles, badges, inputs, dropdowns, and modals.
              </p>
            </div>

            {/* 1. BUTTONS */}
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Button Variants & Sizes</CardTitle>
                  <CardDescription>
                    All variants feature focus rings, loading states, and active tactile response.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={btnLoading}
                      onChange={(e) => setBtnLoading(e.target.checked)}
                      className="rounded"
                    />
                    <span>Loading</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={btnDisabled}
                      onChange={(e) => setBtnDisabled(e.target.checked)}
                      className="rounded"
                    />
                    <span>Disabled</span>
                  </label>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    leftIcon={Sparkles}
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Primary Button
                  </Button>

                  <Button
                    variant="gold"
                    leftIcon={Crown}
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Guild Action (Gold)
                  </Button>

                  <Button
                    variant="secondary"
                    leftIcon={Shield}
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Secondary
                  </Button>

                  <Button
                    variant="outline"
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Outline
                  </Button>

                  <Button
                    variant="ghost"
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Ghost
                  </Button>

                  <Button
                    variant="danger"
                    leftIcon={Trash2}
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Destructive
                  </Button>

                  <Button
                    variant="subtle"
                    loading={btnLoading}
                    disabled={btnDisabled}
                  >
                    Subtle Accent
                  </Button>
                </div>

                {/* Sizes Row */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-slate-400 mr-2">Sizes:</span>
                  <Button size="xs" variant="secondary">
                    Extra Small (xs)
                  </Button>
                  <Button size="sm" variant="secondary">
                    Small (sm)
                  </Button>
                  <Button size="md" variant="secondary">
                    Medium (md)
                  </Button>
                  <Button size="lg" variant="secondary">
                    Large (lg)
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 2. BADGES */}
            <Card>
              <CardHeader>
                <CardTitle>Badges & Status Indicators</CardTitle>
                <CardDescription>
                  Used for quest difficulty, state pills, role markers, and live presence.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="indigo" dot pulse>
                    In Progress
                  </Badge>
                  <Badge variant="gold" icon={Crown}>
                    Mythic (+750 XP)
                  </Badge>
                  <Badge variant="emerald" dot>
                    Completed & Honoured
                  </Badge>
                  <Badge variant="rose" dot pulse>
                    Critical / Due Soon
                  </Badge>
                  <Badge variant="sky">Available Bounty</Badge>
                  <Badge variant="purple" mono>
                    LEVEL 12
                  </Badge>
                  <Badge variant="slate" onRemove={() => alert('Removed tag')}>
                    Dismissible Tag
                  </Badge>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-slate-400 mr-2">Sizes:</span>
                  <Badge size="xs" variant="indigo">
                    XS Pill
                  </Badge>
                  <Badge size="sm" variant="indigo">
                    SM Pill
                  </Badge>
                  <Badge size="md" variant="indigo">
                    MD Pill
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* 3. FORM CONTROLS & INPUTS */}
            <Card>
              <CardHeader>
                <CardTitle>Form Controls & Inputs</CardTitle>
                <CardDescription>
                  Consistent borders, focus rings, helper text, and validation states.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Adventurer Name"
                    placeholder="e.g. Roland of Gilead"
                    leftIcon={Shield}
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value)}
                    helperText="Visible to your guild party members."
                  />

                  <Input
                    label="Validated Secret Key"
                    placeholder="Enter passphrase"
                    required
                    leftIcon={Lock}
                    error={demoInputError ? 'Invalid authentication key' : null}
                    helperText={!demoInputError ? 'Click button below to trigger error state.' : null}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setDemoInputError(!demoInputError)}
                  >
                    Toggle Error State
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <Select
                    label="Assignee Party Role"
                    options={[
                      { value: 'adventurer', label: 'Adventurer (Frontline Dev)' },
                      { value: 'gm', label: 'Guild Master (Reviewer)' },
                      { value: 'apprentice', label: 'Apprentice (Junior)' },
                    ]}
                  />

                  <div className="p-3 bg-slate-50 dark:bg-[#090D17] rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Zero-Latency Realtime Sync
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Broadcast changes over Socket.IO immediately.
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={demoToggle}
                      onChange={(v) => setDemoToggle(v)}
                    />
                  </div>
                </div>

                <Textarea
                  label="Quest Lore & Scope Description"
                  rows={2}
                  placeholder="Describe requirements, acceptance criteria, and technical guidelines..."
                  helperText="Markdown syntax is supported."
                />
              </CardContent>
            </Card>

            {/* 4. MODALS & DROPDOWNS */}
            <Card>
              <CardHeader>
                <CardTitle>Overlays: Modals & Dropdowns</CardTitle>
                <CardDescription>
                  Dismiss on Outside Click, close on Escape, backdrop blur, and focus management.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Modal Trigger */}
                  <Button
                    variant="primary"
                    leftIcon={Maximize2}
                    onClick={() => setDemoModalOpen(true)}
                  >
                    Open Design System Modal
                  </Button>

                  {/* Dropdown Menu Trigger */}
                  <Dropdown
                    trigger={({ isOpen }) => (
                      <Button variant="secondary" rightIcon={ChevronRight}>
                        Interactive Dropdown Menu
                      </Button>
                    )}
                  >
                    {({ close }) => (
                      <div>
                        <DropdownHeader>Guild Actions</DropdownHeader>
                        <DropdownItem
                          icon={Sparkles}
                          onClick={() => {
                            alert('Claimed bounty!');
                            close();
                          }}
                        >
                          Claim Bounty
                        </DropdownItem>
                        <DropdownItem
                          icon={Crown}
                          badge="GM Only"
                          onClick={() => {
                            alert('Opened review');
                            close();
                          }}
                        >
                          Review Deliverables
                        </DropdownItem>
                        <DropdownDivider />
                        <DropdownItem
                          icon={Trash2}
                          danger
                          onClick={() => {
                            alert('Abandoned quest');
                            close();
                          }}
                        >
                          Abandon Quest
                        </DropdownItem>
                      </div>
                    )}
                  </Dropdown>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 5: STATES & FEEDBACK */}
        {/* ========================================================================= */}
        {activeTab === 'states' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg font-cinzel font-bold text-slate-900 dark:text-slate-100">
                Application States & Feedback
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standardized patterns for loading skeletons, empty screens, errors, and alerts.
              </p>
            </div>

            {/* Alert Banners */}
            <div className="space-y-3">
              <Alert variant="info" title="Zero-Latency Synchronization Active">
                Connected to WebSocket engine with sub-25ms round-trip latency. Optimistic concurrency control is armed.
              </Alert>

              <Alert variant="success" title="Deliverable Approved & Honoured">
                Guild Master Roland accepted your PR. 750 XP has been bestowed to your character!
              </Alert>

              <Alert variant="warning" title="Deadline Approaching">
                Quest "Refactor Concurrency Engine" deadline is in less than 3 hours.
              </Alert>

              <Alert variant="error" title="Optimistic Concurrency Collision (409)">
                Another adventurer modified this quest while your change was in flight. Please refresh.
              </Alert>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Loading Skeleton Demo */}
              <Card>
                <CardHeader>
                  <CardTitle>Loading Skeleton State</CardTitle>
                  <CardDescription>Prevents layout shifts during network fetches.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <QuestCardSkeleton />
                </CardContent>
              </Card>

              {/* Empty State Demo */}
              <Card>
                <CardHeader>
                  <CardTitle>Empty State</CardTitle>
                  <CardDescription>When filters return no quests or list is clear.</CardDescription>
                </CardHeader>
                <CardContent>
                  <EmptyState
                    title="No Quests Awaiting Review"
                    description="All deliverables have been inspected and honoured. Rest at the tavern until new submissions arrive."
                    actionLabel="View Active Sprints"
                    onAction={() => alert('Viewing Sprints')}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Error State with Retry Demo */}
            <Card>
              <CardHeader>
                <CardTitle>Error State with Action Recovery</CardTitle>
                <CardDescription>For broken network sockets or API exceptions.</CardDescription>
              </CardHeader>
              <CardContent>
                <ErrorState
                  title="Lost Connection to Guild Citadel"
                  message="Failed to establish secure WebSocket connection. Reconnect attempts will back off exponentially."
                  onRetry={() => alert('Retrying connection...')}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 6: TOKENS & ELEVATION */}
        {/* ========================================================================= */}
        {activeTab === 'tokens' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg font-cinzel font-bold text-slate-900 dark:text-slate-100">
                Design Tokens: Radii, Shadows & Borders
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Consistent geometric units creating visual rhythm throughout the desktop experience.
              </p>
            </div>

            {/* Border Radii */}
            <Card>
              <CardHeader>
                <CardTitle>Border Radii Hierarchy</CardTitle>
                <CardDescription>From subtle micro-elements to full pill badges.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
                  {[
                    { label: 'rounded-xs (4px)', class: 'rounded-xs', role: 'Micro dots' },
                    { label: 'rounded-sm (6px)', class: 'rounded-sm', role: 'Badges / tags' },
                    { label: 'rounded-md (8px)', class: 'rounded-md', role: 'Inputs / Small btns' },
                    { label: 'rounded-lg (10px)', class: 'rounded-lg', role: 'Nav tabs / Buttons' },
                    { label: 'rounded-xl (14px)', class: 'rounded-xl', role: 'Quest Cards' },
                    { label: 'rounded-2xl (18px)', class: 'rounded-2xl', role: 'Modals / Drawers' },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className={`p-4 bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-1 ${r.class}`}
                    >
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                        {r.label}
                      </span>
                      <span className="text-[10px] text-slate-400">{r.role}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Elevation Shadows */}
            <Card>
              <CardHeader>
                <CardTitle>Elevation & Shadows</CardTitle>
                <CardDescription>
                  Subtle layered elevation avoiding excessive glow or heavy drop-shadows.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-5 bg-white dark:bg-[#0D121F] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-card">
                    <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 mb-1">
                      shadow-card
                    </div>
                    <div className="text-[11px] text-slate-500">Base quest & overview cards</div>
                  </div>

                  <div className="p-5 bg-white dark:bg-[#0D121F] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-card-hover">
                    <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 mb-1">
                      shadow-card-hover
                    </div>
                    <div className="text-[11px] text-slate-500">Interactive hover lift</div>
                  </div>

                  <div className="p-5 bg-white dark:bg-[#0D121F] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-dropdown">
                    <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 mb-1">
                      shadow-dropdown
                    </div>
                    <div className="text-[11px] text-slate-500">Context menus & popovers</div>
                  </div>

                  <div className="p-5 bg-white dark:bg-[#0D121F] rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-modal">
                    <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 mb-1">
                      shadow-modal
                    </div>
                    <div className="text-[11px] text-slate-500">Centered modal dialogs</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* DEMO MODAL DIALOG */}
      {/* ========================================================================= */}
      <Modal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Mythic Quest Assignment"
        subtitle="Example accessible modal conforming to design system specifications"
        icon={Crown}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDemoModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                alert('Quest confirmed in Design System demo!');
                setDemoModalOpen(false);
              }}
            >
              Accept Quest
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Alert variant="info" title="Guild Master Authorization Required">
            Accepting this quest assigns you to lead Sprint 44 with +750 XP on completion.
          </Alert>

          <Input
            label="Quest Objective"
            defaultValue="Implement Real-time WebRTC Signaling"
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Difficulty Tier"
              options={[
                { value: 'mythic', label: 'Mythic (+750 XP)' },
                { value: 'hard', label: 'Hard (+400 XP)' },
                { value: 'medium', label: 'Medium (+200 XP)' },
              ]}
            />
            <Input label="Deadline" type="date" defaultValue="2026-12-01" />
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Modal features outside-click dismissal, <kbd className="font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded border text-[10px]">Esc</kbd> key
            listening, focus trapping considerations, and locked body scroll.
          </p>
        </div>
      </Modal>
    </div>
  );
}
