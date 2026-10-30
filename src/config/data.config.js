export const TAXONOMY_LEVELS = [
    { value: "kingdom", name: "Giới", englishName: "Kingdom" },
    { value: "phylum", name: "Ngành", englishName: "Phylum" },
    { value: "class", name: "Lớp", englishName: "Class" },
    { value: "order", name: "Bộ", englishName: "Order" },
    { value: "family", name: "Họ", englishName: "Family" },
    { value: "genus", name: "Chi", englishName: "Genus" },
    { value: "species", name: "Loài", englishName: "Species" },
];

export const TAXONOMY_OPTIONS = {
    cell: [
        { value: "P", label: "Nhân sơ" },
        { value: "E", label: "Nhân thực" },
        { value: "B", label: "Cả hai" }
    ],

    nutrition: [
        { value: "A", label: "Tự dưỡng" },
        { value: "H", label: "Dị dưỡng" },
        { value: "M", label: "Hỗn hợp" }
    ],

    reproduction: [
        { value: "A", label: "Vô tính" },
        { value: "S", label: "Hữu tính" },
        { value: "B", label: "Cả hai" }
    ],

    habitat: [
        { value: "Rừng nhiệt đới", label: "Rừng nhiệt đới" },
        { value: "Rừng ôn đới", label: "Rừng ôn đới" },
        { value: "Đại dương & Biển", label: "Đại dương & Biển" },
        { value: "Nước ngọt", label: "Nước ngọt" },
        { value: "Rừng ngập mặn & Duyên hải", label: "Rừng ngập mặn & Duyên hải" },
        { value: "Vùng núi cao", label: "Vùng núi cao" },
        { value: "Sa mạc & Hoang mạc", label: "Sa mạc & Hoang mạc" },
        { value: "Đồng cỏ & Savanna", label: "Đồng cỏ & Savanna" },
        { value: "Bắc cực & Băng tuyết", label: "Bắc cực & Băng tuyết" },
        { value: "Đô thị & Nông nghiệp", label: "Đô thị & Nông nghiệp" }
    ],

    distribution: [
        { value: "Đặc hữu Việt Nam", label: "Đặc hữu Việt Nam" },
        { value: "Đông Nam Á", label: "Đông Nam Á" },
        { value: "Châu Á", label: "Châu Á" },
        { value: "Châu Âu", label: "Châu Âu" },
        { value: "Châu Phi", label: "Châu Phi" },
        { value: "Bắc Mỹ", label: "Bắc Mỹ" },
        { value: "Nam Mỹ", label: "Nam Mỹ" },
        { value: "Châu Đại Dương", label: "Châu Đại Dương" },
        { value: "Bắc Cực & Nam Cực", label: "Bắc Cực & Nam Cực" },
        { value: "Toàn cầu", label: "Phân bố toàn cầu" }
    ],

    size_units: [
        { value: "mm", label: "mm" },
        { value: "cm", label: "cm" },
        { value: "m", label: "m" },
        { value: "μm", label: "μm" }
    ],

    weight_units: [
        { value: "mg", label: "mg" },
        { value: "g", label: "g" },
        { value: "kg", label: "kg" },
        { value: "tấn", label: "tấn" }
    ],

    lifespan_units: [
        { value: "giờ", label: "giờ" },
        { value: "ngày", label: "ngày" },
        { value: "tháng", label: "tháng" },
        { value: "năm", label: "năm" }
    ]
};