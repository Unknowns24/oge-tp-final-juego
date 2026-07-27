import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./VisualSelect.module.css";

export default function VisualSelect({
  label,
  value,
  options,
  onChange,
  renderOption,
  iconOnly = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const listboxId = useId();
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      const clickedTrigger = containerRef.current?.contains(event.target);
      const clickedMenu = menuRef.current?.contains(event.target);
      if (!clickedTrigger && !clickedMenu) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;

    function updateMenuPosition() {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const viewportPadding = 8;
      const gap = 6;
      const triggerRect = trigger.getBoundingClientRect();
      const width = Math.min(triggerRect.width, window.innerWidth - viewportPadding * 2);
      const left = Math.min(
        Math.max(triggerRect.left, viewportPadding),
        window.innerWidth - viewportPadding - width,
      );
      const spaceBelow = window.innerHeight - triggerRect.bottom - viewportPadding;
      const spaceAbove = triggerRect.top - viewportPadding;
      const preferredHeight = Math.min(menu.scrollHeight, 320);
      const opensAbove = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
      const availableHeight = opensAbove ? spaceAbove - gap : spaceBelow - gap;
      const maxHeight = Math.max(96, Math.min(320, availableHeight));
      const renderedHeight = Math.min(menu.scrollHeight, maxHeight);
      const top = opensAbove
        ? Math.max(viewportPadding, triggerRect.top - gap - renderedHeight)
        : Math.min(
            triggerRect.bottom + gap,
            window.innerHeight - viewportPadding - renderedHeight,
          );

      setMenuStyle({
        left,
        maxHeight,
        top,
        visibility: "visible",
        width,
      });
    }

    updateMenuPosition();
    const animationFrame = window.requestAnimationFrame(updateMenuPosition);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const animationFrame = window.requestAnimationFrame(() => {
      optionRefs.current[activeIndex]?.focus();
    });

    return () => window.cancelAnimationFrame(animationFrame);
  }, [activeIndex, isOpen]);

  function openMenu(index = selectedIndex) {
    setActiveIndex(index);
    setMenuStyle(null);
    setIsOpen(true);
  }

  function closeMenu({ restoreFocus = false } = {}) {
    setIsOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }

  function selectOption(option) {
    onChange(option.value);
    closeMenu({ restoreFocus: true });
  }

  function handleTriggerKeyDown(event) {
    if (["Enter", " ", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      openMenu(selectedIndex);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(selectedIndex);
    }
  }

  function handleOptionKeyDown(event, index) {
    let nextIndex = index;

    if (event.key === "ArrowDown") nextIndex = (index + 1) % options.length;
    if (event.key === "ArrowUp") nextIndex = (index - 1 + options.length) % options.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = options.length - 1;

    if (nextIndex !== index) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(options[index]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu({ restoreFocus: true });
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  }

  const floatingMenu = isOpen
    ? createPortal(
        <div
          aria-label={`Opciones de ${label.toLowerCase()}`}
          className={`${styles.menu} ${iconOnly ? styles.iconMenu : ""}`}
          id={listboxId}
          ref={menuRef}
          role="listbox"
          style={menuStyle || { visibility: "hidden" }}
        >
          {options.map((option, index) => {
            const selected = option.value === selectedOption.value;
            return (
              <button
                aria-label={iconOnly ? option.label : undefined}
                aria-selected={selected}
                className={`${styles.option} ${selected ? styles.selected : ""}`}
                key={option.value}
                onClick={() => selectOption(option)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                role="option"
                tabIndex={index === activeIndex ? 0 : -1}
                title={iconOnly ? option.label : undefined}
                type="button"
              >
                <span>{renderOption(option)}</span>
                {selected && <Check aria-hidden="true" className={styles.check} size={17} />}
              </button>
            );
          })}
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <div className={styles.field} ref={containerRef}>
        <span className={styles.label}>{label}</span>
        <button
          aria-controls={listboxId}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={`${label}: ${selectedOption.label}`}
          className={`${styles.trigger} ${iconOnly ? styles.iconTrigger : ""}`}
          onClick={() => (isOpen ? closeMenu() : openMenu())}
          onKeyDown={handleTriggerKeyDown}
          ref={triggerRef}
          type="button"
        >
          <span className={styles.triggerContent}>{renderOption(selectedOption)}</span>
          <ChevronDown className={isOpen ? styles.chevronOpen : ""} size={18} />
        </button>
      </div>
      {floatingMenu}
    </>
  );
}
