"use client";

import { useState } from "react";
import { FaPen } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { NAV_NONE, navClass, navStyle } from "./menuStyle";

const CHECKERBOARD = { background: "repeating-conic-gradient(#d1d5db 0% 25%, #ffffff 0% 50%) 50% / 10px 10px" };

// Vorschau der Kategorien-Leiste der Gastansicht (CategoryNav in MenuClient.js)
// samt Farbauswahl. Gespeichert wird über api/user/profil/updateHero (navColor).
export function CategoryNavBar({ categories, navColor, setNavColor, onSave, onCancel, saving, swatches, allowCustom, t }) {
  const [editing, setEditing] = useState(false);
  const tp = t.page;

  const swatchClass = (active) => `w-8 h-8 rounded-full border-4 transition-all ${active ? "border-gray-800 scale-110 shadow-lg" : "border-gray-200 hover:border-gray-400"}`;

  const save = async () => {
    if (await onSave()) setEditing(false);
  };

  const cancel = () => {
    onCancel();
    setEditing(false);
  };

  return (
    <>
      <nav className={`relative w-full border-b shadow-sm ${navClass(navColor)}`} style={navStyle(navColor)}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pr-14">
          <ul className="flex gap-2 py-3 items-center overflow-x-auto sm:flex-wrap">
            {categories.map((cat, i) => (
              <li key={cat.id} className="shrink-0">
                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium border ${i === 0 ? "bg-yellow-400 border-yellow-400 text-gray-900" : "bg-white border-gray-200 text-gray-600"}`}>{cat.name}</span>
              </li>
            ))}
          </ul>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="absolute top-1/2 -translate-y-1/2 right-3 p-2 rounded-lg bg-white/80 hover:bg-white text-gray-600 hover:text-gray-900 shadow-sm transition-all" title={tp.editCategoryNav}>
            <FaPen className="w-4 h-4" />
          </button>
        )}
      </nav>

      {editing && (
        <div className="w-full bg-white border-b shadow-sm px-4 py-4">
          <div className="max-w-lg mx-auto flex flex-col items-center gap-3">
            <p className="text-xs text-gray-500 uppercase tracking-widest">{tp.categoryNavColor}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button title={t.colors.none} aria-label={t.colors.none} onClick={() => setNavColor(NAV_NONE)} className={swatchClass(navColor === NAV_NONE)} style={CHECKERBOARD} />
              <button title={tp.navColorDefault} aria-label={tp.navColorDefault} onClick={() => setNavColor(null)} className={`${swatchClass(!navColor)} bg-white/90 text-[10px] font-semibold text-gray-500`}>
                A
              </button>
              {swatches.map(({ color, key }) => (
                <button key={color} title={t.colors[key]} aria-label={t.colors[key]} onClick={() => setNavColor(color)} className={swatchClass(navColor === color)} style={{ backgroundColor: color }} />
              ))}
              {allowCustom && (
                <input type="color" title={tp.customColor} value={navColor?.startsWith("#") ? navColor : "#ffffff"} onChange={(e) => setNavColor(e.target.value)} className="w-8 h-8 rounded-full border-4 border-gray-200 hover:border-gray-400 transition-all cursor-pointer bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none" />
              )}
            </div>
            <div className="flex gap-2 mt-1">
              <Button size="sm" onClick={save} disabled={saving}>
                {saving ? t.common.saving : t.common.save}
              </Button>
              <Button size="sm" variant="outline" onClick={cancel}>
                {t.common.cancel}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
