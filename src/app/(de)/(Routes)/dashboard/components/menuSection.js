"use client";

import React, { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { FaPen, FaTrash } from "react-icons/fa";
import { ArrowRightLeft, CheckCircle, Copy, XCircle } from "lucide-react";

import { SelectItem } from "./selectItem";
import { EdditCategoryMenu } from "./edditCategoryWin";
import { bgColorClass, bgColorStyle } from "./ColorPicker";
import { ALLERGENS } from "@/lib/allergens";
import { RADIUS_CLASS, DENSITY_CLASS } from "./menuStyle";
import { AdditiveMarks, DishTagBadges, VariantPriceList, dishPriceLabel } from "@/app/components/DishDetails";
import { useUiLanguage } from "@/app/components/useUiLanguage";

/** Trifft die Editor-Suche dieses Gericht? (Name, Beschreibung, Größen) */
export const dishMatchesSearch = (dish, term) => {
  const q = term?.trim().toLowerCase();
  if (!q) return true;
  return [dish?.name, dish?.description, ...(dish?.variants ?? []).map((v) => v.label)].some((text) => text?.toLowerCase().includes(q));
};


const AllergenBadges = ({ allergens, locale = "de" }) => {
  if (!allergens || allergens.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {allergens.map((key) => {
        const a = ALLERGENS.find((x) => x.key === key);
        return (
          <span key={key} title={(locale === "de" ? a?.name : (a?.nameEn ?? a?.name)) ?? key} className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-300">
            {a?.id ?? "?"}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Eine Kategorie im Editor: Kopfzeile mit Aktionen und die Gericht-Tabelle.
 *
 * Bewusst auf Modulebene und nicht innerhalb von PageBuilder definiert — sonst
 * wird der Komponententyp bei jedem Render der Seite neu erzeugt, React mountet
 * alle Kategorien neu und der lokale Zustand (gewählte Farbe, Verfügbarkeit,
 * aufgeklappte Zeile) fällt auf die Serverwerte zurück.
 */
const MenuSection = ({
  title,
  menuItems,
  categoryId,
  groupName,
  bgColor,
  fontColor,
  borderRadius,
  elevated,
  leaderDots,
  titleAlign,
  titleUppercase,
  density,
  font,
  headingFont,
  deletedDishes,
  deletedCategories,
  onDeleteDish,
  onDeleteCategory,
  onDuplicateDish,
  onDuplicateCategory,
  onRequestMoveDish,
  onCategoryRenamed,
  restaurantId,
  userID,
  positionNum,
  allowPremiumColor,
  allowAvailability,
  searchTerm = "",
}) => {
  const { t: uiDict, locale } = useUiLanguage();
  const t = uiDict.dashboard;
  const tm = t.menuSection;
  const [localBorderRadius, setLocalBorderRadius] = useState(borderRadius);
  const [localElevated, setLocalElevated] = useState(elevated ?? true);
  const [localBgColor, setLocalBgColor] = useState(bgColor);
  const [localFontColor, setLocalFontColor] = useState(fontColor ?? "");
  const [localLeaderDots, setLocalLeaderDots] = useState(leaderDots ?? false);
  const [localTitleAlign, setLocalTitleAlign] = useState(titleAlign || "center");
  const [localTitleUppercase, setLocalTitleUppercase] = useState(titleUppercase ?? false);
  // Überschrift: sofort nach dem Speichern im Dialog anzeigen (optimistisch),
  // bei einem Fehler setzt der Dialog sie zurück.
  const [localTitle, setLocalTitle] = useState(title);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [openItem, setOpenItem] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [openCategoryMenu, setOpenCategoryMenu] = useState(false);
  const [changedItems, setChangedItems] = useState({});
  const [pendingDeleteDishId, setPendingDeleteDishId] = useState(null);
  const [confirmDeleteCategory, setConfirmDeleteCategory] = useState(false);

  const [stockMap, setStockMap] = useState(() => Object.fromEntries((menuItems ?? []).map((d) => [d.id, d.stock ?? "isAvailable"])));

  // Kommen frische Serverdaten an (Speichern, Preis-Massenänderung, Verschieben),
  // sind die optimistischen lokalen Kopien überholt — der Server gewinnt.
  // Ein reines Neurendern ändert die Array-Identität nicht, der Effekt läuft
  // also nicht bei jedem Tastendruck.
  useEffect(() => {
    setStockMap(Object.fromEntries((menuItems ?? []).map((d) => [d.id, d.stock ?? "isAvailable"])));
    setChangedItems({});
  }, [menuItems]);

  // Gestaltung neu übernehmen, wenn sie von außen geändert wurde (Theme
  // angewendet oder zurückgenommen) — sonst bliebe bis zum Neuladen die alte
  // Optik stehen. Eigene Änderungen im Kategorie-Dialog laufen über die
  // lokalen Setter und lösen das nicht aus.
  useEffect(() => {
    setLocalBorderRadius(borderRadius);
    setLocalElevated(elevated ?? true);
    setLocalBgColor(bgColor);
    setLocalFontColor(fontColor ?? "");
    setLocalLeaderDots(leaderDots ?? false);
    setLocalTitleAlign(titleAlign || "center");
    setLocalTitleUppercase(titleUppercase ?? false);
  }, [borderRadius, elevated, bgColor, fontColor, leaderDots, titleAlign, titleUppercase]);

  useEffect(() => {
    setLocalTitle(title);
  }, [title]);

  const isCategoryDeleted = deletedCategories.includes(categoryId);
  const allItems = (menuItems ?? []).map((item) => (changedItems[item.id] ? { ...item, ...changedItems[item.id] } : item));
  const searching = searchTerm.trim().length > 0;
  // Bei aktiver Suche passt der Kategoriename als Treffer für alle Gerichte darin.
  const categoryMatches = searching && localTitle?.toLowerCase().includes(searchTerm.trim().toLowerCase());
  const displayItems = searching && !categoryMatches ? allItems.filter((item) => dishMatchesSearch(item, searchTerm)) : allItems;

  const toggleAvailability = async (e, dishId) => {
    e.stopPropagation();
    const current = stockMap[dishId] ?? "isAvailable";
    const next = current === "isAvailable" ? "outOfStock" : "isAvailable";

    setStockMap((prev) => ({ ...prev, [dishId]: next }));
    try {
      const resp = await fetch("/api/user/profil/updateDishAvailability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dishId, restaurantId, stock: next }),
      });
      if (!resp.ok) throw new Error("availability update failed");
      toast.success(next === "isAvailable" ? tm.markedAvailable : tm.markedUnavailable);
    } catch {
      setStockMap((prev) => ({ ...prev, [dishId]: current }));
      toast.error(tm.statusError);
    }
  };

  const toggleExpand = (index) => setExpandedIndex(expandedIndex === index ? null : index);

  const openMenuItemEddit = (item) => {
    setSelectedItem(item);
    setOpenItem(true);
  };

  const fontStyle = !isCategoryDeleted && localFontColor ? { color: localFontColor } : {};

  // Aktionen pro Gericht — auf Mobil wird die Spalte sonst zu breit, deshalb wrap.
  const DishActions = ({ item }) => (
    <div className="flex gap-1 flex-wrap">
      <Button
        size="icon"
        variant="secondary"
        title={tm.editDish}
        onClick={(e) => {
          e.stopPropagation();
          openMenuItemEddit(item);
        }}
      >
        <FaPen />
      </Button>

      <Button
        size="icon"
        variant="outline"
        title={tm.duplicateDish}
        onClick={(e) => {
          e.stopPropagation();
          onDuplicateDish({ dish: item, categoryName: localTitle, groupName });
        }}
      >
        <Copy className="size-4" />
      </Button>

      <Button
        size="icon"
        variant="outline"
        title={tm.moveDish}
        onClick={(e) => {
          e.stopPropagation();
          onRequestMoveDish({ dish: item, categoryId });
        }}
      >
        <ArrowRightLeft className="size-4" />
      </Button>

      <Button
        size="icon"
        variant="destructive"
        title={tm.deleteDish}
        onClick={(e) => {
          e.stopPropagation();
          setPendingDeleteDishId(item.id);
        }}
      >
        <FaTrash />
      </Button>

      {allowAvailability && (
        <Button
          size="icon"
          variant="outline"
          title={stockMap[item.id] === "outOfStock" ? tm.unavailableToggle : tm.availableToggle}
          onClick={(e) => toggleAvailability(e, item.id)}
          className={stockMap[item.id] === "outOfStock" ? "border-red-400 text-red-500 hover:bg-red-50" : "border-green-400 text-green-600 hover:bg-green-50"}
        >
          {stockMap[item.id] === "outOfStock" ? <XCircle className="size-4" /> : <CheckCircle className="size-4" />}
        </Button>
      )}
    </div>
  );

  // Suche ohne Treffer in dieser Kategorie → ganz ausblenden
  if (searching && displayItems.length === 0) return null;

  return (
    <div className={`${RADIUS_CLASS[localBorderRadius] ?? "rounded-xl"} ${localElevated ? "shadow-lg" : "border border-gray-200"} ${DENSITY_CLASS[density] ?? ""} max-w-7xl h-full max-h-full w-full overflow-hidden ${bgColorClass(localBgColor)}`} style={bgColorStyle(localBgColor)}>
      {/* Mobil stehen die Knoepfe ueber dem Titel; ab sm liegen sie wie bisher
          links darueber, damit der Titel mittig bleibt */}
      <div className={`relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-center gap-3 py-4 sm:py-6 px-3 sm:px-4 border-b ${bgColorClass(localBgColor)}`} style={bgColorStyle(localBgColor)}>
        <h3 className={`w-full text-xl sm:text-3xl md:text-4xl font-semibold wrap-break-words ${localTitleUppercase ? "uppercase tracking-widest" : ""} ${isCategoryDeleted ? "text-red-600 line-through" : ""}`} style={{ ...fontStyle, textAlign: localTitleAlign, ...(headingFont ? { fontFamily: headingFont } : {}) }}>
          {localTitle}
        </h3>

        <div className="flex gap-2 sm:absolute sm:left-4 sm:top-1/2 sm:-translate-y-1/2">
          <Button onClick={() => setOpenCategoryMenu((o) => !o)} size="icon" variant="outline" title={tm.styleCategory}>
            <FaPen />
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon" variant="outline" title={tm.duplicateCategory} onClick={() => onDuplicateCategory({ categoryName: localTitle, groupName, dishes: allItems })}>
                <Copy className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{tm.duplicateCategoryHint}</TooltipContent>
          </Tooltip>

          <Button variant="destructive" size="icon" onClick={() => setConfirmDeleteCategory(true)} title={tm.deleteCategory}>
            <FaTrash />
          </Button>
        </div>
      </div>

      {/* Mobil: Karten statt Tabelle. Die Aktionsspalte allein ist breiter als
          ein Telefon — als Tabelle bliebe nur seitliches Scrollen. Gleiches
          Muster wie in der Gaesteansicht (MenuClient.js). */}
      <div className="sm:hidden divide-y">
        {displayItems.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-6">{tm.empty}</p>
        ) : (
          displayItems.map((item, index) => {
            const isDeleted = deletedDishes.includes(item.id);
            return (
              <div key={item.id ?? index} className={`px-3 py-3 ${isDeleted ? "bg-red-100" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className={`min-w-0 flex-1 ${isDeleted ? "text-red-600 line-through" : "text-gray-900"}`} style={isDeleted ? {} : fontStyle}>
                    <p className={`font-serif wrap-break-words ${stockMap[item.id] === "outOfStock" ? "text-gray-400" : ""}`}>
                      {item.name}
                      <AdditiveMarks additives={item.additives} locale={locale} />
                    </p>
                    {item.description && (
                      <p className="text-sm text-gray-500 wrap-break-words" style={isDeleted ? {} : fontStyle}>
                        {item.description}
                      </p>
                    )}
                    {allowAvailability && stockMap[item.id] === "outOfStock" && <p className="text-xs font-medium text-red-500 mt-0.5">{tm.unavailable}</p>}
                    <DishTagBadges tags={item.tags} spiceLevel={item.spiceLevel} locale={locale} />
                    <AllergenBadges allergens={item.allergens} locale={locale} />
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`font-mono text-sm ${isDeleted ? "text-red-600 line-through" : "text-gray-800"}`} style={isDeleted ? {} : fontStyle}>
                      {dishPriceLabel(item, locale)}
                    </span>
                    <VariantPriceList variants={item.variants} />
                  </div>
                </div>
                <div className="mt-2">
                  <DishActions item={item} />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="hidden sm:block overflow-x-auto">
        <Table className="w-full table-fixed" style={{ fontFamily: font }}>
          <colgroup>
            <col className="w-48 lg:w-56" />
            <col className="w-full" />
            <col className="w-24" />
          </colgroup>
          <TableHeader>
            <TableRow className={`hover:bg-gray-100 w-full ${bgColorClass(localBgColor)}`} style={bgColorStyle(localBgColor)}>
              <TableHead className="text-left" style={fontStyle}>
                {tm.colActions}
              </TableHead>
              <TableHead className="text-left" style={fontStyle}>
                {tm.colDishes}
              </TableHead>
              <TableHead className="text-right" style={fontStyle}>
                {tm.colPrice}
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {displayItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-sm text-gray-400 py-6">
                  {tm.empty}
                </TableCell>
              </TableRow>
            ) : (
              displayItems.map((item, index) => {
                const isDeleted = deletedDishes.includes(item.id);
                return (
                  <Fragment key={item.id ?? index}>
                    <TableRow className={`${isDeleted ? "bg-red-100 hover:bg-red-200" : "hover:bg-gray-50"} transition-colors duration-200 cursor-pointer border-b`} onClick={() => toggleExpand(index)}>
                      <TableCell className="align-middle">
                        <DishActions item={item} />
                      </TableCell>

                      <TableCell className={`align-middle ${isDeleted ? "text-red-600 line-through" : "text-gray-900"}`} style={isDeleted ? {} : fontStyle}>
                        <div className="flex flex-col">
                          <div className="flex items-baseline gap-2">
                            <span className={`font-serif truncate ${stockMap[item.id] === "outOfStock" ? "text-gray-400" : ""}`}>
                              {item.name}
                              <AdditiveMarks additives={item.additives} locale={locale} />
                            </span>
                            {localLeaderDots && <span aria-hidden className="flex-1 min-w-6 border-b border-dotted border-current opacity-40" />}
                          </div>
                          {item.description && (
                            <span className="text-sm text-gray-500" style={isDeleted ? {} : fontStyle}>
                              {item.description}
                            </span>
                          )}
                          {allowAvailability && stockMap[item.id] === "outOfStock" && <span className="text-xs font-medium text-red-500 mt-0.5">{tm.unavailable}</span>}
                          <DishTagBadges tags={item.tags} spiceLevel={item.spiceLevel} locale={locale} />
                          <AllergenBadges allergens={item.allergens} locale={locale} />
                        </div>
                      </TableCell>

                      <TableCell className={`text-right align-middle whitespace-nowrap ${isDeleted ? "text-red-600 line-through" : "text-gray-800"}`} style={isDeleted ? {} : fontStyle}>
                        <div className="font-mono">{dishPriceLabel(item, locale)}</div>
                        <VariantPriceList variants={item.variants} />
                      </TableCell>
                    </TableRow>
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <SelectItem open={openItem} onOpenChange={setOpenItem} selectedItem={selectedItem} setChangedItem={(item) => setChangedItems((prev) => ({ ...prev, [item.id]: item }))} restaurantId={restaurantId} />

      {/* Bestätigungs-Dialog: Gericht löschen */}
      <ConfirmDialog
        open={pendingDeleteDishId !== null}
        onOpenChange={(open) => !open && setPendingDeleteDishId(null)}
        title={tm.confirmDeleteDishTitle}
        description={tm.confirmDeleteDishText}
        confirmLabel={t.common.delete}
        onConfirm={() => {
          onDeleteDish(pendingDeleteDishId);
          setPendingDeleteDishId(null);
        }}
      />

      {/* Bestätigungs-Dialog: Kategorie löschen */}
      <ConfirmDialog
        open={confirmDeleteCategory}
        onOpenChange={setConfirmDeleteCategory}
        title={tm.confirmDeleteCategoryTitle}
        description={tm.confirmDeleteCategoryText}
        confirmLabel={tm.deleteCategory}
        onConfirm={() => {
          onDeleteCategory(categoryId);
          setConfirmDeleteCategory(false);
        }}
      />

      <EdditCategoryMenu
        open={openCategoryMenu}
        onOpenChange={setOpenCategoryMenu}
        selectedCategory={{
          name: localTitle,
          position: 0,
          color: localBgColor,
          fontColor: localFontColor,
          borderRadius: localBorderRadius,
          elevated: localElevated,
          leaderDots: localLeaderDots,
          titleAlign: localTitleAlign,
          titleUppercase: localTitleUppercase,
          id: categoryId,
        }}
        setChangedCategory={() => {}}
        onBorderRadiusChange={setLocalBorderRadius}
        onElevatedChange={setLocalElevated}
        onColorChange={setLocalBgColor}
        onFontColorChange={setLocalFontColor}
        onLeaderDotsChange={setLocalLeaderDots}
        onTitleAlignChange={setLocalTitleAlign}
        onTitleUppercaseChange={setLocalTitleUppercase}
        onNameChange={setLocalTitle}
        onSaved={(changes) => {
          if ("name" in changes) onCategoryRenamed?.(categoryId, changes.name);
        }}
        category={localTitle}
        restaurantId={restaurantId}
        userID={userID}
        categoryId={categoryId}
        position={positionNum}
        allowPremiumColor={allowPremiumColor}
      />
    </div>
  );
};

export { MenuSection, AllergenBadges };
