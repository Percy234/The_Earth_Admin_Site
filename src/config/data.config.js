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

export const CONSERVATION_STATUS_OPTIONS = [
    { value: "LC", label: "Ít quan tâm", color: "#16A34A" },
    { value: "NT", label: "Sắp bị đe dọa", color: "#84CC16" },
    { value: "VU", label: "Sắp nguy cấp", color: "#EAB308" },
    { value: "EN", label: "Nguy cấp", color: "#F97316" },
    { value: "CR", label: "Cực kỳ nguy cấp", color: "#DC2626" },
    { value: "EW", label: "Tuyệt chủng ngoài tự nhiên", color: "#7C3AED" },
    { value: "EX", label: "Tuyệt chủng", color: "#111827" },
    { value: "DD", label: "Thiếu dữ liệu", color: "#64748B" }
];

export const SPECIES_TRAIT_PRESETS = [
    {
        key: "land_animal",
        label: "Trên cạn",
        traits: [
            { label: "Cân nặng", value: "", unit: "kg" },
            { label: "Tốc độ tối đa", value: "", unit: "km/h" },
            { label: "Chế độ ăn", value: "", unit: "" },
            { label: "Thời gian hoạt động", value: "", unit: "" },
            { label: "Tập tính xã hội", value: "", unit: "" },
            { label: "Thời gian mang thai / ấp", value: "", unit: "ngày" }
        ]
    },
    {
        key: "aquatic_animal",
        label: "Dưới nước",
        traits: [
            { label: "Cân nặng", value: "", unit: "kg" },
            { label: "Độ sâu sinh sống", value: "", unit: "m" },
            { label: "Môi trường nước", value: "", unit: "" },
            { label: "Kiểu hô hấp", value: "", unit: "" },
            { label: "Tốc độ bơi", value: "", unit: "km/h" },
            { label: "Chế độ ăn", value: "", unit: "" }
        ]
    },
    {
        key: "flying_animal",
        label: "Biết bay",
        traits: [
            { label: "Sải cánh", value: "", unit: "cm" },
            { label: "Cân nặng", value: "", unit: "g" },
            { label: "Tốc độ bay", value: "", unit: "km/h" },
            { label: "Tập tính di cư", value: "", unit: "" },
            { label: "Chế độ ăn", value: "", unit: "" }
        ]
    },
    {
        key: "plant",
        label: "Thực vật",
        traits: [
            { label: "Dạng thân", value: "", unit: "" },
            { label: "Mùa ra hoa / kết quả", value: "", unit: "" },
            { label: "Nhu cầu ánh sáng", value: "", unit: "" },
            { label: "Loại đất / Độ ẩm", value: "", unit: "" },
            { label: "Nhóm thực vật", value: "", unit: "" }
        ]
    },
    {
        key: "fungi_microbe",
        label: "Nấm & Vi sinh",
        traits: [
            { label: "Kiểu sống", value: "", unit: "" },
            { label: "Nhiệt độ tối ưu", value: "", unit: "°C" },
            { label: "Độc tính / Vai trò", value: "", unit: "" },
            { label: "Cơ chất sinh trưởng", value: "", unit: "" }
        ]
    }
];