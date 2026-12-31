export const CURRENCIES = ["CAD", "USD", "EUR", "RUB", "GBP", "CHF", "CNY", "AED", "TRY", "KZT", "GYD"];
export const ALLOYS = { 375: { color: "#e3bd7c" }, 500: { color: "#e6ba6c" }, 585: { color: "#e8b75c" }, 750: { color: "#eeb549" }, 916: { color: "#f2b035" }, 925: { color: "#dcdcd8" } };
export const PROBES = [[375, "9K"], [417, "10K"], [500, "12K"], [583, "14K", "p583"], [585, "14K", "p585"], [750, "18K"], [875, "21K"], [916, "22K"], [958, "23K"], [999, "24K"]];
export const T = {
  en: {
    title: "Maple leaf earrings", lead: "Two designs with files for a jeweler. Pick a size and a metal, then download what you need.",
    designs: "Designs", hearts: "Two hearts", stars: "Two stars", front: "Front", back: "Back", side: "Side", views: "View", expand: "Open full screen", collapse: "Close full screen", viewer: "3D model. Drag to turn it.", drag: "Drag to turn, pinch to zoom", failed: "The 3D view couldn't load. The files below still work.",
    size: "Ring size, mm", coin: "The same width as a Canadian $2 coin (28 mm).", coin2: "A Canadian $2 coin is 28 mm wide.", metal: "Metal", count: "Weigh", one: "One", pair: "A pair", currency: "Currency", language: "Language",
    weight: "Weight with lock", value: "Metal value", height: "Total height", open: "Open area", g: "g", mm: "mm",
    estimate: "Weight is calculated from the 3D model, without casting waste. The metal value is not the price of a finished earring: casting, polishing, labor and markup come on top.",
    a375: "Gold 375 (9K)", a500: "Gold 500 (12K)", a585: "Gold 585 (14K)", a750: "Gold 750 (18K)", a916: "Gold 916 (22K)", a925: "Silver 925",
    files: "Files for the jeweler", filesNote: "All files are for the size you picked, in millimetres.", three: "3D model", flat: "Flat drawings",
    f_step: "Exact solid for CAD: Rhino, Matrix, Fusion", f_stl: "For wax or resin printing", f_obj: "Mesh for Blender, ZBrush, 3ds Max", f_fbx: "Mesh for Maya, 3ds Max, Cinema 4D", f_glb: "Mesh for web and phone viewers",
    f_pdf: "Dimensioned drawing, A4", f_dxf: "Outline for laser or CNC cutting", f_svg: "Vector outline, true size", f_solid: "Vector silhouette, filled", f_png: "Flat black silhouette, 1200 dpi",
    drawing: "Dimensioned drawing", photos: "In polished gold", photoNote: "Computer pictures of the 30 mm pair. Both sides are flat and mirror polished.",
    gold: "Gold marks and prices", probe: "European mark", karat: "Karat", purity: "Pure gold", perg: "Price per gram", p583: "Soviet mark, US 14K", p585: "Europe, Russia",
    world: "Price per gram by currency", cur: "Currency", oz: "Ounce, pure", refresh: "Update prices", live: "Market price at", saved: "Couldn't reach the live price. Saved price from", noPrice: "Prices aren't loaded yet.",
    priceNote: "Market price of the pure gold in each alloy. Shops and refiners pay less and charge more. Not financial advice.",
    notes: "Before you make it", n1: "Use a nickel-free alloy. The wire passes through a piercing, so round and polish its tip.", n2: "Thread the pendant's ring onto the wire first, then bend the small loop closed. Its gap must stay narrower than the ring's metal.", n3: "The plate is 1.5 mm thick at every size. Lines inside the leaf are about 1 mm wide.", n4: "Check shrinkage, wall thickness and the lock's spring for your own casting process. Nothing here has been made or worn yet.",
    source: "Gold and silver prices: gold-api.com. Exchange rates: open.er-api.com.",
  },
  ru: {
    title: "Серьги «Кленовый лист»", lead: "Две модели для ювелира. Выберите размер и пробу, затем скачайте файлы.",
    designs: "Модели", hearts: "Два сердца", stars: "Две звезды", front: "Спереди", back: "Сзади", side: "Сбоку", views: "Вид", expand: "На весь экран", collapse: "Закрыть полный экран", viewer: "3D-модель. Потяните, чтобы повернуть.", drag: "Потяните, чтобы повернуть. Сведите пальцы для масштаба", failed: "3D-модель не загрузилась. Файлы ниже доступны.",
    size: "Диаметр кольца, мм", coin: "Как канадская монета 2 доллара (28 мм).", coin2: "Канадская монета 2 доллара: 28 мм.", metal: "Металл", count: "Вес", one: "Одна", pair: "Пара", currency: "Валюта", language: "Язык",
    weight: "Вес с замком", value: "Стоимость металла", height: "Общая высота", open: "Просветы", g: "г", mm: "мм",
    estimate: "Вес рассчитан по 3D-модели, без потерь на литьё. Стоимость металла не равна цене готовой серьги: литьё, полировка, работа и наценка считаются отдельно.",
    a375: "Золото 375 (9K)", a500: "Золото 500 (12K)", a585: "Золото 585 (14K)", a750: "Золото 750 (18K)", a916: "Золото 916 (22K)", a925: "Серебро 925",
    files: "Файлы для ювелира", filesNote: "Все файлы в миллиметрах, для выбранного размера.", three: "3D-модель", flat: "Плоские чертежи",
    f_step: "Точное тело для САПР: Rhino, Matrix, Fusion", f_stl: "Для печати воском или смолой", f_obj: "Сетка для Blender, ZBrush, 3ds Max", f_fbx: "Сетка для Maya, 3ds Max, Cinema 4D", f_glb: "Сетка для сайтов и телефона",
    f_pdf: "Чертёж с размерами, A4", f_dxf: "Контур для лазера или ЧПУ", f_svg: "Векторный контур, 1:1", f_solid: "Векторный силуэт с заливкой", f_png: "Чёрный силуэт, 1200 dpi",
    drawing: "Чертёж с размерами", photos: "В полированном золоте", photoNote: "Компьютерные изображения пары 30 мм. Обе стороны плоские, с зеркальной полировкой.",
    gold: "Пробы и цены на золото", probe: "Проба", karat: "Караты", purity: "Чистое золото", perg: "Цена за грамм", p583: "СССР, 14K в США", p585: "Европа, Россия",
    world: "Цена за грамм в разных валютах", cur: "Валюта", oz: "Унция, 999", refresh: "Обновить цены", live: "Рыночная цена на", saved: "Нет связи с источником. Сохранённая цена от", noPrice: "Цены ещё не загружены.",
    priceNote: "Рыночная цена чистого золота в сплаве. В магазинах дороже, при скупке дешевле. Это не финансовая рекомендация.",
    notes: "Перед изготовлением", n1: "Нужен сплав без никеля. Проволока проходит через прокол, поэтому её кончик надо скруглить и отполировать.", n2: "Сначала наденьте ушко подвески на проволоку, затем загните маленькую петлю. Зазор в ней должен быть уже металла ушка.", n3: "Толщина пластины 1,5 мм при любом размере. Линии внутри листа шириной около 1 мм.", n4: "Проверьте усадку, толщину стенок и упругость замка для своей технологии литья. Изделие ещё никто не изготовил и не носил.",
    source: "Цены на золото и серебро: gold-api.com. Курсы валют: open.er-api.com.",
  },
};
