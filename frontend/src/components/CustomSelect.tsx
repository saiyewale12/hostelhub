import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface CustomSelectOption<T = string | number> {
  value: T;
  label: React.ReactNode;
  textLabel?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface CustomSelectProps<T = string | number> {
  value: T;
  onChange: (value: T) => void;
  options: CustomSelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  itemClassName?: string;
  ariaLabel?: string;
  id?: string;
  name?: string;
  prefix?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: 'input' | 'filter' | 'search' | 'plain';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  required?: boolean;
}

export default function CustomSelect<T extends string | number = string>({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  triggerClassName = '',
  menuClassName = '',
  itemClassName = '',
  ariaLabel,
  id,
  name,
  prefix,
  icon,
  variant = 'input',
  size = 'md',
  fullWidth = true,
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const selectId = id || generatedId;

  // Selected option
  const selectedOption = options.find((opt) => opt.value === value);

  // Determine flip direction on open
  const toggleDropdown = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        // Flip upwards if less than 220px below and more space above
        setOpenUpwards(spaceBelow < 220 && spaceAbove > spaceBelow);
      }
      return next;
    });
  }, [disabled]);

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Reset highlighted index when opened
  useEffect(() => {
    if (isOpen) {
      const selectedIdx = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, options, value]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0 || !menuRef.current) return;
    const items = menuRef.current.querySelectorAll<HTMLElement>('[role="option"]');
    const targetItem = items[highlightedIndex];
    if (targetItem) {
      targetItem.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, highlightedIndex]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleDropdown();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          let next = prev + 1;
          while (next < options.length && options[next].disabled) next++;
          return next < options.length ? next : prev;
        });
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          let next = prev - 1;
          while (next >= 0 && options[next].disabled) next--;
          return next >= 0 ? next : prev;
        });
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < options.length) {
          const opt = options[highlightedIndex];
          if (!opt.disabled) {
            onChange(opt.value);
            setIsOpen(false);
            triggerRef.current?.focus();
          }
        }
        break;
      }
      case 'Escape':
      case 'Tab': {
        setIsOpen(false);
        break;
      }
    }
  };

  // Base trigger styling variants
  let triggerBaseStyle = '';
  if (variant === 'input') {
    const sizeClasses =
      size === 'sm'
        ? 'px-3 py-1.5 text-xs rounded-lg'
        : size === 'lg'
        ? 'px-4 py-3 text-base rounded-xl'
        : 'px-3.5 py-2.5 text-sm rounded-lg';

    triggerBaseStyle = `flex items-center justify-between gap-2.5 w-full border bg-white ${sizeClasses} font-medium text-[#2D1720] shadow-sm transition-all text-left ${
      isOpen
        ? 'border-[#7F011F] ring-2 ring-[#7F011F]/15'
        : 'border-slate-300 hover:border-[#7F011F]/50'
    } ${disabled ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-60' : 'cursor-pointer'}`;
  } else if (variant === 'filter') {
    triggerBaseStyle = `flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold text-[#2D1720] transition-all text-left ${
      isOpen
        ? 'border-[#7F011F] ring-2 ring-[#7F011F]/15 bg-[#F5EBD0]'
        : 'border-[#D9C9AA]/80 bg-[#FAF5EB] hover:bg-[#F5EBD0]/80 hover:border-[#7F011F]/40'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;
  } else if (variant === 'search') {
    triggerBaseStyle = `flex items-center justify-between gap-2 w-full bg-transparent border-0 outline-none p-0 text-xs sm:text-sm font-medium text-[#2D1720] transition-all text-left ${
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    }`;
  } else {
    // plain
    triggerBaseStyle = `flex items-center justify-between gap-2 transition-all cursor-pointer ${
      disabled ? 'opacity-50 cursor-not-allowed' : ''
    }`;
  }

  const containerWidthClass =
    variant === 'search'
      ? 'flex-1 min-w-0 flex items-center'
      : fullWidth
      ? 'w-full'
      : 'inline-block';

  return (
    <div
      ref={containerRef}
      className={`relative ${containerWidthClass} ${className}`}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden input for form submission if name provided */}
      {name && <input type="hidden" name={name} value={String(value)} />}

      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={toggleDropdown}
        className={`${triggerBaseStyle} ${triggerClassName}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1 truncate">
          {icon && <span className="shrink-0 text-primary-700">{icon}</span>}
          {prefix && <span className="shrink-0">{prefix}</span>}
          <span className="truncate">
            {selectedOption ? selectedOption.label : <span className="text-slate-400">{placeholder}</span>}
          </span>
        </div>
        <ChevronDown
          size={variant === 'filter' ? 13 : 15}
          strokeWidth={2.4}
          className={`shrink-0 text-primary-700 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-50 min-w-full rounded-xl border border-[#D9C9AA] bg-white p-1.5 shadow-xl shadow-stone-900/10 overflow-y-auto max-h-64 transition-all ${
            openUpwards ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${menuClassName}`}
          style={{ minWidth: 'max(100%, 170px)' }}
        >
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400 text-center">No options available</div>
          ) : (
            options.map((option, idx) => {
              const isSelected = option.value === value;
              const isHighlighted = idx === highlightedIndex;

              return (
                <div
                  key={String(option.value)}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (option.disabled) return;
                    onChange(option.value);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`group flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#FDF2F4] text-[#7F011F] font-semibold'
                      : isHighlighted
                      ? 'bg-[#FAF5EB] text-[#7F011F]'
                      : 'text-[#2D1720] hover:bg-[#FAF5EB] hover:text-[#7F011F]'
                  } ${option.disabled ? 'opacity-40 cursor-not-allowed' : ''} ${itemClassName}`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {option.icon && <span className="shrink-0">{option.icon}</span>}
                    <div className="truncate">
                      <div className="truncate">{option.label}</div>
                      {option.description && (
                        <div className="text-[11px] text-slate-500 font-normal truncate mt-0.5">
                          {option.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check size={15} strokeWidth={2.5} className="text-[#7F011F] shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
