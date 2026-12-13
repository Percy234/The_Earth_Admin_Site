import { useState } from "react";
import { Box, Flex, Grid, HStack, Icon, Input, Text, VStack } from "@chakra-ui/react";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import {
    CONSERVATION_STATUS_OPTIONS,
    SPECIES_TRAIT_PRESETS,
    TAXONOMY_OPTIONS
} from "../../config/data.config";

function NeoInputBox({ isDark, children, h = "34px", px = 2 }) {
    return (
        <Box position="relative" ml="3px" w="calc(100% - 3px)">
            <Box
                position="absolute"
                top="3px"
                left="-3px"
                w="100%"
                h="100%"
                bg={isDark ? "white" : "black"}
                zIndex={1}
            />
            <Flex
                position="relative"
                zIndex={2}
                h={h}
                px={px}
                align="center"
                border={isDark ? "2px solid white" : "2px solid black"}
                bg={isDark ? "#141e33" : "white"}
            >
                {children}
            </Flex>
        </Box>
    );
}

function TagFieldEditor({ label, placeholder, values, presets = [], isDark, onChange }) {
    const [draft, setDraft] = useState("");
    const safeValues = Array.isArray(values) ? values : [];

    const addTag = (raw) => {
        const clean = raw.trim();
        if (!clean || safeValues.includes(clean)) return;
        onChange([...safeValues, clean]);
        setDraft("");
    };

    const toggleTag = (tag) => {
        if (safeValues.includes(tag)) {
            onChange(safeValues.filter((item) => item !== tag));
        } else {
            onChange([...safeValues, tag]);
        }
    };

    const customTags = safeValues.filter((tag) => !presets.some((p) => p.value === tag));

    return (
        <Box>
            <Text
                fontSize="9px"
                fontWeight="900"
                textTransform="uppercase"
                letterSpacing="0.8px"
                color={isDark ? "gray.400" : "gray.500"}
                mb={1.5}
            >
                {label}
            </Text>

            {presets.length > 0 && (
                <Flex flexWrap="wrap" gap={1.5} mb={2}>
                    {presets.map((opt) => {
                        const active = safeValues.includes(opt.value);
                        return (
                            <Box
                                key={opt.value}
                                as="button"
                                type="button"
                                px={2}
                                py={1}
                                border={isDark ? "2px solid white" : "2px solid black"}
                                bg={active ? "#38A169" : isDark ? "#141e33" : "white"}
                                color={active ? "white" : isDark ? "white" : "black"}
                                fontSize="9px"
                                fontWeight="800"
                                cursor="pointer"
                                _hover={{ bg: "#38A169", color: "white" }}
                                onClick={() => toggleTag(opt.value)}
                            >
                                {opt.label}
                            </Box>
                        );
                    })}
                </Flex>
            )}

            {customTags.length > 0 && (
                <Flex flexWrap="wrap" gap={1.5} mb={2}>
                    {customTags.map((tag) => (
                        <Flex
                            key={tag}
                            align="center"
                            gap={1}
                            px={2}
                            py={0.5}
                            bg="#38A169"
                            color="white"
                            border={isDark ? "2px solid white" : "2px solid black"}
                            fontSize="9px"
                            fontWeight="800"
                        >
                            <Text>{tag}</Text>
                            <Box
                                as="button"
                                type="button"
                                cursor="pointer"
                                fontWeight="900"
                                onClick={() => toggleTag(tag)}
                            >
                                ×
                            </Box>
                        </Flex>
                    ))}
                </Flex>
            )}

            <NeoInputBox isDark={isDark} h="32px">
                <Input
                    placeholder={placeholder}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            addTag(draft);
                        }
                    }}
                    border="none"
                    outline="none"
                    boxShadow="none"
                    p={0}
                    h="100%"
                    fontSize="11px"
                    fontWeight="600"
                    _focus={{ boxShadow: "none", outline: "none" }}
                />
                {draft.trim() && (
                    <Box
                        as="button"
                        type="button"
                        px={1.5}
                        py={0.5}
                        bg="#38A169"
                        color="white"
                        fontSize="9px"
                        fontWeight="900"
                        cursor="pointer"
                        flexShrink={0}
                        onClick={() => addTag(draft)}
                    >
                        +
                    </Box>
                )}
            </NeoInputBox>
        </Box>
    );
}

export default function SpeciesFieldsPanel({ formData, isDark, handleChange }) {
    const traits = Array.isArray(formData.traits) ? formData.traits : [];

    const applyPreset = (preset) => {
        const existingLabels = new Set(
            traits.map((t) => (t.label || "").trim().toLowerCase())
        );
        const toAdd = preset.traits
            .filter((t) => !existingLabels.has(t.label.trim().toLowerCase()))
            .map((t) => ({ ...t }));
        if (toAdd.length > 0) {
            handleChange("traits", [...traits, ...toAdd]);
        }
    };

    const addEmptyTrait = () => {
        handleChange("traits", [...traits, { label: "", value: "", unit: "" }]);
    };

    const updateTrait = (idx, field, val) => {
        const next = traits.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
        handleChange("traits", next);
    };

    const removeTrait = (idx) => {
        handleChange("traits", traits.filter((_, i) => i !== idx));
    };

    const measurementFields = [
        {
            key: "average_size",
            label: "Kích thước TB",
            placeholder: "VD: 120 - 150",
            units: TAXONOMY_OPTIONS.size_units
        },
        {
            key: "average_weight",
            label: "Cân nặng TB",
            placeholder: "VD: 50 - 80",
            units: TAXONOMY_OPTIONS.weight_units
        },
        {
            key: "lifespan",
            label: "Tuổi thọ TB",
            placeholder: "VD: 15 - 20",
            units: TAXONOMY_OPTIONS.lifespan_units
        }
    ];

    return (
        <VStack spacing={4} align="stretch" mt={4}>
            <Box>
                <Text
                    fontSize="9px"
                    fontWeight="900"
                    textTransform="uppercase"
                    letterSpacing="0.8px"
                    color={isDark ? "gray.400" : "gray.500"}
                    mb={1.5}
                >
                    Bảo Tồn (IUCN)
                </Text>
                <Grid templateColumns="repeat(4, 1fr)" gap={1.5}>
                    {CONSERVATION_STATUS_OPTIONS.map((st) => {
                        const isSelected = formData.conservation_status === st.value;
                        return (
                            <Box
                                key={st.value}
                                as="button"
                                type="button"
                                h="30px"
                                border={isDark ? "2px solid white" : "2px solid black"}
                                bg={isSelected ? st.color : isDark ? "#141e33" : "white"}
                                color={isSelected ? "white" : isDark ? "white" : "black"}
                                fontSize="10px"
                                fontWeight="900"
                                cursor="pointer"
                                title={st.label}
                                _hover={{ bg: st.color, color: "white" }}
                                onClick={() =>
                                    handleChange("conservation_status", isSelected ? "" : st.value)
                                }
                            >
                                {st.value}
                            </Box>
                        );
                    })}
                </Grid>
            </Box>

            <TagFieldEditor
                label="Tên gọi khác / Tiếng Anh"
                placeholder="Nhập tên khác rồi nhấn Enter..."
                values={formData.other_names}
                isDark={isDark}
                onChange={(next) => handleChange("other_names", next)}
            />

            <VStack spacing={2.5} align="stretch">
                {measurementFields.map((mf) => {
                    const currentVal = formData[mf.key] || { value: "", unit: mf.units[0]?.value || "" };
                    return (
                        <Box key={mf.key}>
                            <Text
                                fontSize="9px"
                                fontWeight="900"
                                textTransform="uppercase"
                                letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1}
                            >
                                {mf.label}
                            </Text>
                            <HStack spacing={1.5}>
                                <Box flex={2}>
                                    <NeoInputBox isDark={isDark} h="32px">
                                        <Input
                                            placeholder={mf.placeholder}
                                            value={currentVal.value || ""}
                                            onChange={(e) =>
                                                handleChange(mf.key, {
                                                    ...currentVal,
                                                    value: e.target.value
                                                })
                                            }
                                            border="none"
                                            outline="none"
                                            boxShadow="none"
                                            p={0}
                                            h="100%"
                                            fontSize="11px"
                                            fontWeight="700"
                                            _focus={{ boxShadow: "none", outline: "none" }}
                                        />
                                    </NeoInputBox>
                                </Box>
                                <Box
                                    as="select"
                                    flex={1}
                                    h="32px"
                                    px={1.5}
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    color={isDark ? "white" : "black"}
                                    fontSize="11px"
                                    fontWeight="800"
                                    value={currentVal.unit || mf.units[0]?.value || ""}
                                    onChange={(e) =>
                                        handleChange(mf.key, {
                                            ...currentVal,
                                            unit: e.target.value
                                        })
                                    }
                                >
                                    {mf.units.map((u) => (
                                        <option
                                            key={u.value}
                                            value={u.value}
                                            style={{
                                                backgroundColor: isDark ? "#141e33" : "#ffffff",
                                                color: isDark ? "white" : "black"
                                            }}
                                        >
                                            {u.label}
                                        </option>
                                    ))}
                                </Box>
                            </HStack>
                        </Box>
                    );
                })}
            </VStack>

            <TagFieldEditor
                label="Môi trường sống"
                placeholder="Thêm môi trường khác (Enter)..."
                values={formData.habitat}
                presets={TAXONOMY_OPTIONS.habitat}
                isDark={isDark}
                onChange={(next) => handleChange("habitat", next)}
            />

            <TagFieldEditor
                label="Phân bố địa lý"
                placeholder="Thêm vùng phân bố khác (Enter)..."
                values={formData.distribution}
                presets={TAXONOMY_OPTIONS.distribution}
                isDark={isDark}
                onChange={(next) => handleChange("distribution", next)}
            />

            <Box>
                <Text
                    fontSize="9px"
                    fontWeight="900"
                    textTransform="uppercase"
                    letterSpacing="0.8px"
                    color={isDark ? "gray.400" : "gray.500"}
                    mb={1.5}
                >
                    Bộ Mẫu Thuộc Tính Chuyên Biệt
                </Text>
                <Flex flexWrap="wrap" gap={1.5} mb={2.5}>
                    {SPECIES_TRAIT_PRESETS.map((preset) => (
                        <Box
                            key={preset.key}
                            as="button"
                            type="button"
                            px={2}
                            py={1}
                            border={isDark ? "2px solid white" : "2px solid black"}
                            bg={isDark ? "#141e33" : "white"}
                            color={isDark ? "white" : "black"}
                            fontSize="9px"
                            fontWeight="900"
                            textTransform="uppercase"
                            cursor="pointer"
                            _hover={{ bg: "#38A169", color: "white" }}
                            onClick={() => applyPreset(preset)}
                        >
                            + {preset.label}
                        </Box>
                    ))}
                </Flex>

                {traits.length > 0 && (
                    <VStack spacing={2} align="stretch" mb={2}>
                        {traits.map((trait, idx) => (
                            <Box
                                key={idx}
                                p={2}
                                border={isDark ? "2px solid white" : "2px solid black"}
                                bg={isDark ? "#141e33" : "#f8fafc"}
                            >
                                <Flex align="center" gap={1.5} mb={1.5}>
                                    <Input
                                        placeholder="Tên thuộc tính (VD: Độ sâu)"
                                        value={trait.label || ""}
                                        onChange={(e) => updateTrait(idx, "label", e.target.value)}
                                        h="28px"
                                        px={2}
                                        borderRadius="0"
                                        border={isDark ? "1px solid rgba(255,255,255,0.2)" : "1px solid black"}
                                        bg={isDark ? "#0f172a" : "white"}
                                        fontSize="11px"
                                        fontWeight="800"
                                    />
                                    <Flex
                                        as="button"
                                        type="button"
                                        w="28px"
                                        h="28px"
                                        flexShrink={0}
                                        align="center"
                                        justify="center"
                                        border="1px solid black"
                                        bg="white"
                                        color="#E53E3E"
                                        cursor="pointer"
                                        _hover={{ bg: "#E53E3E", color: "white" }}
                                        onClick={() => removeTrait(idx)}
                                    >
                                        <Icon as={LuTrash2} boxSize={3.5} />
                                    </Flex>
                                </Flex>
                                <HStack spacing={1.5}>
                                    <Input
                                        flex={2}
                                        placeholder="Giá trị"
                                        value={trait.value || ""}
                                        onChange={(e) => updateTrait(idx, "value", e.target.value)}
                                        h="28px"
                                        px={2}
                                        borderRadius="0"
                                        border={isDark ? "1px solid rgba(255,255,255,0.2)" : "1px solid black"}
                                        bg={isDark ? "#0f172a" : "white"}
                                        fontSize="11px"
                                        fontWeight="600"
                                    />
                                    <Input
                                        flex={1}
                                        placeholder="Đơn vị"
                                        value={trait.unit || ""}
                                        onChange={(e) => updateTrait(idx, "unit", e.target.value)}
                                        h="28px"
                                        px={2}
                                        borderRadius="0"
                                        border={isDark ? "1px solid rgba(255,255,255,0.2)" : "1px solid black"}
                                        bg={isDark ? "#0f172a" : "white"}
                                        fontSize="11px"
                                        fontWeight="600"
                                    />
                                </HStack>
                            </Box>
                        ))}
                    </VStack>
                )}

                <Box
                    position="relative"
                    ml="3px"
                    w="calc(100% - 3px)"
                    cursor="pointer"
                    onClick={addEmptyTrait}
                >
                    <Box
                        position="absolute"
                        top="3px"
                        left="-3px"
                        w="100%"
                        h="100%"
                        bg={isDark ? "white" : "black"}
                        zIndex={1}
                    />
                    <Flex
                        position="relative"
                        zIndex={2}
                        h="32px"
                        align="center"
                        justify="center"
                        gap={1}
                        border={isDark ? "2px solid white" : "2px solid black"}
                        bg={isDark ? "#141e33" : "white"}
                        color={isDark ? "white" : "black"}
                        transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                        _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                    >
                        <Icon as={LuPlus} boxSize={3.5} />
                        <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.5px">
                            Thêm thuộc tính riêng
                        </Text>
                    </Flex>
                </Box>
            </Box>
        </VStack>
    );
}
