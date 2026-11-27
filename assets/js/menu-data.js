/* Menu transcribed from the printed Pho Sure and Cafe menu boards.
   Prices in USD. `no` matches the numbers on the in-store menu. */
window.PhoSure = window.PhoSure || {};

PhoSure.categories = [
  { id: "appetizers", vi: "Khai Vị",           en: "Appetizers" },
  { id: "pho",        vi: "Phở",               en: "Beef & Chicken Pho" },
  { id: "hu-tieu",    vi: "Hủ Tiếu",           en: "Southern Noodle Soup" },
  { id: "specialty",  vi: "Bún & Bánh Canh",   en: "Specialty Noodle Soups" },
  { id: "bun",        vi: "Bún",               en: "Vermicelli Bowls" },
  { id: "com",        vi: "Cơm",               en: "Rice Plates" },
  { id: "other",      vi: "Món Khác",          en: "Other Dishes" }
];

PhoSure.menu = [
  // Appetizers
  { id: "goi-cuon", cat: "appetizers", no: null, name: "Gỏi Cuốn Tôm", qty: "2 cuốn / 2 rolls", en: "Fresh Shrimp Spring Rolls", price: 6.50, img: "goi-cuon",
    desc: { en: "Fresh rice paper rolls filled with shrimp, vermicelli noodles, lettuce and herbs. Served with peanut dipping sauce.",
            vi: "Bánh tráng cuốn tôm, bún, xà lách và rau thơm. Ăn kèm nước chấm đậu phộng." } },
  { id: "cha-gio", cat: "appetizers", no: null, name: "Chả Giò", qty: "2 cuốn / 2 rolls", en: "Crispy Vietnamese Egg Rolls", price: 5.00, img: "cha-gio",
    desc: { en: "Golden crispy egg rolls filled with seasoned pork, vegetables and glass noodles. Served with fish sauce.",
            vi: "Chả giò chiên giòn nhân thịt heo, rau củ và miến. Ăn kèm nước mắm." } },
  { id: "canh-ga", cat: "appetizers", no: null, name: "Cánh Gà Chiên Nước Mắm", en: "Fish Sauce Glazed Chicken Wings", price: 10.00, img: "canh-ga",
    desc: { en: "Crispy fried chicken wings tossed in a savory, sweet and garlicky fish sauce glaze.",
            vi: "Cánh gà chiên giòn áo nước mắm tỏi mặn ngọt." } },

  // Pho
  { id: "pho-dac-biet", cat: "pho", no: 3, name: "Phở Đặc Biệt", en: "Special Combination Beef Pho", price: 16.50, img: "pho-dac-biet", tags: ["signature"],
    desc: { en: "Rare steak, brisket, meatballs and tendon in aromatic beef broth.",
            vi: "Tái, nạm, bò viên & gân trong nước dùng bò thơm." } },
  { id: "pho-tai-nam-bo-vien", cat: "pho", no: 4, name: "Phở Tái Nạm Bò Viên", en: "Rare Steak, Brisket & Beef Meatball Pho", price: 15.50, img: "pho-tai-nam-bo-vien",
    desc: { en: "Rice noodle soup with rare steak, brisket and meatballs in aromatic beef broth.",
            vi: "Phở tái, nạm và bò viên trong nước dùng bò thơm." } },
  { id: "pho-tai-nam", cat: "pho", no: 5, name: "Phở Tái Nạm", en: "Rare Steak & Brisket Pho", price: 14.50, img: "pho-tai-nam",
    desc: { en: "Rice noodle soup with tender rare steak and brisket in aromatic beef broth.",
            vi: "Phở tái và nạm mềm trong nước dùng bò thơm." } },
  { id: "pho-ga", cat: "pho", no: 6, name: "Phở Gà", en: "Chicken Pho", price: 14.00, img: "pho-ga",
    desc: { en: "Traditional Vietnamese rice noodle soup with tender chicken in a fragrant broth.",
            vi: "Phở gà truyền thống với thịt gà mềm trong nước dùng thanh thơm." } },
  { id: "pho-tai", cat: "pho", no: 7, name: "Phở Tái", en: "Rare Steak Pho", price: 14.00, img: "pho-tai",
    desc: { en: "Traditional rice noodle soup with thinly sliced rare beef in a rich, aromatic beef broth.",
            vi: "Phở bò tái thái mỏng trong nước dùng bò đậm đà." } },
  { id: "pho-bo-vien", cat: "pho", no: 8, name: "Phở Bò Viên", en: "Beef Meatball Pho", price: 13.50, img: "pho-bo-vien",
    desc: { en: "Traditional rice noodle soup with tender beef meatballs in a rich, aromatic beef broth.",
            vi: "Phở bò viên trong nước dùng bò đậm đà." } },

  // Hu tieu
  { id: "hu-tieu-nam-vang", cat: "hu-tieu", no: 9, name: "Hủ Tiếu Nam Vang", en: "Phnom Penh Style Noodle Soup", price: 15.50, img: "hu-tieu-nam-vang",
    desc: { en: "Rice noodle soup topped with sliced pork, shrimp, quail eggs, ground pork and pork heart in a savory pork broth.",
            vi: "Hủ tiếu với thịt heo, tôm, trứng cút, thịt bằm và tim heo trong nước dùng heo." } },
  { id: "hu-tieu-my-tho", cat: "hu-tieu", no: 10, name: "Hủ Tiếu Mỹ Tho", en: "My Tho Style Noodle Soup", price: 14.50, img: "hu-tieu-my-tho",
    desc: { en: "Southern Vietnamese rice noodle soup with shrimp, sliced pork and quail eggs in a flavorful pork broth.",
            vi: "Hủ tiếu miền Tây với tôm, thịt heo và trứng cút trong nước dùng đậm vị." } },
  { id: "hu-tieu-ga", cat: "hu-tieu", no: 11, name: "Hủ Tiếu Gà", en: "Chicken Rice Noodle Soup", price: 14.00, img: "hu-tieu-ga",
    desc: { en: "Rice noodle soup served with tender chicken in a light, savory broth.",
            vi: "Hủ tiếu gà trong nước dùng thanh ngọt." } },

  // Specialty
  { id: "bun-bo-hue", cat: "specialty", no: 12, name: "Bún Bò Huế", en: "Spicy Hue Style Beef Noodle Soup", price: 16.00, img: "bun-bo-hue", tags: ["signature", "spicy"],
    desc: { en: "Spicy lemongrass beef broth with thick rice noodles, beef brisket, Vietnamese pork sausage and pork.",
            vi: "Nước dùng bò sả cay, bún sợi to, nạm bò, chả lụa & thịt heo." } },
  { id: "banh-canh-gio-heo", cat: "specialty", no: 13, name: "Bánh Canh Giò Heo", en: "Pork Hock Thick Noodle Soup", price: 14.50, img: "banh-canh-gio-heo",
    desc: { en: "Thick, chewy noodles served with pork hock and sliced pork in a savory pork broth.",
            vi: "Bánh canh sợi dai với giò heo và thịt heo trong nước dùng heo." } },
  { id: "banh-canh-ga", cat: "specialty", no: 14, name: "Bánh Canh Gà", en: "Chicken Thick Noodle Soup", price: 14.00, img: "banh-canh-ga",
    desc: { en: "Thick, chewy noodles served with tender chicken in a flavorful broth.",
            vi: "Bánh canh sợi dai với thịt gà mềm trong nước dùng đậm vị." } },

  // Bun
  { id: "bun-tom-thit-nuong", cat: "bun", no: 15, name: "Bún Tôm Thịt Nướng Chả Giò", en: "Grilled Pork, Shrimp & Egg Roll Vermicelli Bowl", price: 15.50, img: "bun-tom-thit-nuong",
    desc: { en: "Rice vermicelli topped with grilled pork, shrimp, crispy egg roll, fresh lettuce and herbs. Served with fish sauce.",
            vi: "Bún với thịt nướng, tôm, chả giò, xà lách và rau thơm. Ăn kèm nước mắm." } },
  { id: "bun-thit-nuong", cat: "bun", no: 16, name: "Bún Thịt Nướng Chả Giò", en: "Grilled Pork & Egg Roll Vermicelli Bowl", price: 14.50, img: "bun-thit-nuong",
    desc: { en: "Rice vermicelli topped with grilled pork, crispy egg roll, fresh lettuce and herbs. Served with fish sauce.",
            vi: "Bún với thịt nướng, chả giò, xà lách và rau thơm. Ăn kèm nước mắm." } },

  // Com
  { id: "com-tam-dac-biet", cat: "com", no: 17, name: "Cơm Tấm Đặc Biệt", en: "Special Combination Broken Rice Plate", price: 16.00, img: "com-tam-dac-biet", tags: ["signature"],
    desc: { en: "Broken rice with grilled pork chop, steamed egg meatloaf and a fried egg.",
            vi: "Sườn nướng, chả trứng hấp & trứng ốp la." } },
  { id: "com-tam-suon-cha-trung", cat: "com", no: 18, name: "Cơm Tấm Sườn Chả Trứng", en: "Grilled Pork Chop, Egg Meatloaf & Fried Egg", price: 15.50, img: "com-tam-suon-cha-trung",
    desc: { en: "Broken rice served with grilled pork chop and steamed egg meatloaf.",
            vi: "Cơm tấm sườn nướng và chả trứng hấp." } },
  { id: "com-suon", cat: "com", no: 19, name: "Cơm Sườn", en: "Grilled Pork Chop Rice Plate", price: 14.50, img: "com-suon",
    desc: { en: "Rice served with a flavorful marinated grilled pork chop.",
            vi: "Cơm với sườn heo ướp nướng thơm lừng." } },
  { id: "com-dui-ga", cat: "com", no: 20, name: "Cơm Đùi Gà Rô Ti", en: "Roasted Chicken Leg Rice", price: 14.50, img: "com-dui-ga",
    desc: { en: "Tender, savory Vietnamese-style roasted chicken leg with steamed white rice.",
            vi: "Đùi gà rô ti kiểu Việt ăn kèm cơm trắng." } },
  { id: "com-chien", cat: "com", no: 21, name: "Cơm Chiên Dương Châu", en: "Yangzhou Style Fried Rice", price: 15.95, img: "com-chien",
    desc: { en: "Wok-fried rice with eggs, Chinese sausage, shrimp, chicken, carrots and green peas.",
            vi: "Cơm chiên với trứng, lạp xưởng, tôm, gà, cà rốt và đậu Hà Lan." } },

  // Other
  { id: "ca-ri-ga", cat: "other", no: 1, name: "Cà Ri Gà", en: "Vietnamese Chicken Curry", price: 15.50, img: "ca-ri-ga",
    desc: { en: "Chicken and potatoes simmered in a rich coconut curry. Served with white rice or bread.",
            vi: "Gà và khoai tây nấu cà ri nước cốt dừa. Ăn kèm cơm trắng hoặc bánh mì." } },
  { id: "bo-kho", cat: "other", no: 2, name: "Bò Kho", en: "Vietnamese Beef Stew", price: 16.00, img: "bo-kho",
    desc: { en: "Slow-cooked beef and carrots in a broth infused with lemongrass and warm spices. Served with rice noodles or bread.",
            vi: "Bò và cà rốt hầm sả cùng gia vị ấm. Ăn kèm hủ tiếu hoặc bánh mì." } }
];
