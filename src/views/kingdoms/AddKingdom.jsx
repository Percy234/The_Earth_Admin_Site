import { useState, useEffect, useRef } from "react";
import {
    Box,
    Flex,
    Stack,
    Icon,
    Text,
    Grid,
    GridItem,
    Image,
    HStack,
    Input,
    VStack,
    Separator,
    Textarea
} from "@chakra-ui/react";
import {
    LuUpload,
    LuPlus,
    LuTrash2,
    LuHeading,
    LuType,
    LuImage,
    LuAlignLeft,
    LuAlignCenter,
    LuAlignRight,
    LuBold,
    LuItalic,
    LuArrowUp,
    LuArrowDown
} from "react-icons/lu";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { TAXONOMY_OPTIONS, TAXONOMY_LEVELS } from "../../config/data.config";
import CanvasBlock from "../../components/form/CanvasBlock";

function getContrastColor(hex) {
    if (!hex) return "#FFFFFF";
    hex = hex.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 155 ? "#0F0F0F" : "#FFFFFF";
}

export default function AddKingdom() {
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const isEdit = !!id;
    const navigate = useNavigate();

    const { theme } = useTheme();
    const isDark = theme === "dark";

    const [templateImgUrl, setTemplateImgUrl] = useState(null);
    const [templateBgUrl, setTemplateBgUrl] = useState(null);

    const imgInputRef = useRef(null);
    const bgInputRef = useRef(null);
    const handleImageChange = (e, setImage) => {
        const file = e.target.files[0];

        if (file) {
            setImage({
                url: URL.createObjectURL(file),
                name: file.name
            });
        }
        e.target.value = "";
    }

    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    const [selectedElementId, setSelectedElementId] = useState(null);
    const blockImgInputRef = useRef(null);
    const replaceImgInputRef = useRef(null);

    const [formData, setFormData] = useState({
        normal_name: "",
        science_name: "",
        taxonomy_level: "kingdom",
        cell_type: "",
        nutrition_mode: "",
        reproduction_type: "",
        theme_color: "#1f2852",
        description: [
            {
                id: `block_${Date.now()}`,
                block_type: "canvas",
                bg_color: "#ffffff",
                elements: []
            }
        ]
    });

    const selectedLevel = TAXONOMY_LEVELS.find(l => l.value === formData.taxonomy_level);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddBlock = () => {
        const newBlock = {
            id: `block_${Date.now()}`,
            block_type: "canvas",
            bg_color: "#ffffff",
            elements: []
        };
        setFormData(prev => {
            const nextDesc = [...prev.description, newBlock];
            setActiveBlockIndex(nextDesc.length - 1);
            return { ...prev, description: nextDesc };
        });
        setSelectedElementId(null);
    };

    const handleUpdateBlock = (index, field, value) => {
        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) =>
                idx === index ? { ...blk, [field]: value } : blk
            );
            return { ...prev, description: nextDesc };
        });
    };

    const handleDeleteBlock = (index) => {
        setFormData(prev => {
            const nextDesc = prev.description.filter((_, idx) => idx !== index);
            setActiveBlockIndex(prevIdx =>
                nextDesc.length === 0 ? 0 : Math.min(prevIdx, nextDesc.length - 1)
            );
            return { ...prev, description: nextDesc };
        });
        setSelectedElementId(null);
    };

    const handleMoveBlock = (index, direction) => {
        setFormData(prev => {
            const targetIndex = index + direction;
            if (targetIndex < 0 || targetIndex >= prev.description.length) return prev;
            const nextDesc = [...prev.description];
            const temp = nextDesc[index];
            nextDesc[index] = nextDesc[targetIndex];
            nextDesc[targetIndex] = temp;
            return { ...prev, description: nextDesc };
        });
        setActiveBlockIndex(prevIdx => {
            const targetIndex = index + direction;
            if (prevIdx === index) return targetIndex;
            if (prevIdx === targetIndex) return index;
            return prevIdx;
        });
    };

    const handleAddElement = (type, extra = {}) => {
        const targetIndex = formData.description.length === 0 ? 0 : activeBlockIndex;
        const currentElements = formData.description[targetIndex]?.elements || [];
        const offsetY = Math.min(70, 12 + currentElements.length * 8);
        const elementId = `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

        let newElement;
        if (type === "heading") {
            newElement = {
                id: elementId,
                type: "heading",
                content: "Tiêu đề mới",
                x: 10,
                y: offsetY,
                width: 50,
                fontSize: 36,
                color: "#0f172a",
                fontWeight: "800",
                fontStyle: "normal",
                textAlign: "left"
            };
        } else if (type === "text") {
            newElement = {
                id: elementId,
                type: "text",
                content: "Nhập nội dung văn bản tại đây...",
                x: 10,
                y: offsetY,
                width: 45,
                fontSize: 16,
                color: "#334155",
                fontWeight: "400",
                fontStyle: "normal",
                textAlign: "left"
            };
        } else {
            newElement = {
                id: elementId,
                type: "image",
                url: extra.url,
                file: extra.file,
                fileName: extra.fileName,
                x: 45,
                y: offsetY,
                width: 38,
                height: 48,
                borderRadius: 8,
                objectFit: "cover"
            };
        }

        setFormData(prev => {
            if (prev.description.length === 0) {
                return {
                    ...prev,
                    description: [
                        {
                            id: `block_${Date.now()}`,
                            block_type: "canvas",
                            bg_color: "#ffffff",
                            elements: [newElement]
                        }
                    ]
                };
            }
            const nextDesc = prev.description.map((blk, idx) =>
                idx === activeBlockIndex
                    ? { ...blk, elements: [...(blk.elements || []), newElement] }
                    : blk
            );
            return { ...prev, description: nextDesc };
        });

        if (formData.description.length === 0) {
            setActiveBlockIndex(0);
        }
        setSelectedElementId(elementId);
    };

    const handleBlockImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            handleAddElement("image", {
                url: URL.createObjectURL(file),
                file,
                fileName: file.name
            });
        }
        e.target.value = "";
    };

    const handleUpdateElement = (blockIdx, elementId, updates) => {
        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) => {
                if (idx !== blockIdx) return blk;
                return {
                    ...blk,
                    elements: (blk.elements || []).map(el =>
                        el.id === elementId ? { ...el, ...updates } : el
                    )
                };
            });
            return { ...prev, description: nextDesc };
        });
    };

    const handleDeleteElement = (blockIdx, elementId) => {
        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) => {
                if (idx !== blockIdx) return blk;
                return {
                    ...blk,
                    elements: (blk.elements || []).filter(el => el.id !== elementId)
                };
            });
            return { ...prev, description: nextDesc };
        });
        if (selectedElementId === elementId) {
            setSelectedElementId(null);
        }
    };

    const handleReplaceImageSelect = (e) => {
        const file = e.target.files[0];
        if (file && selectedElementId) {
            handleUpdateElement(activeBlockIndex, selectedElementId, {
                url: URL.createObjectURL(file),
                file,
                fileName: file.name
            });
        }
        e.target.value = "";
    };

    const activeBlock = formData.description[activeBlockIndex];
    const selectedElement = activeBlock?.elements?.find(el => el.id === selectedElementId) || null;

    useEffect(() => {
        document.title = isEdit ? "Admin | Chỉnh Sửa Giới" : "Admin | Thêm Giới Mới";
    }, [isEdit]);

    const textColor = getContrastColor(formData.theme_color);

    return (
        <Flex
            w="100%"
            minH="calc(100vh - 60px)"
            borderRadius="0"
        >
            <Box
                flex="8"
                minH="100%"
                bg={isDark ? "#0d1117" : "#f1f5f9"}
                color={isDark ? "#ffffff" : "#000000"}
                position="relative"
                borderRadius="0"
                overflowY="auto"
            >
                <Box
                    h="auto"
                    w="100%"
                    display="flex"
                    flexDirection="column"
                    bgColor="#141e33"
                    overflow="hidden"
                    position="relative"
                >
                    <Box
                        position="absolute"
                        top={0}
                        left={0}
                        right={0}
                        h="40px"
                        px={8}
                        display="flex"
                        alignItems="center"
                        zIndex={3}
                    >
                        <Text
                            color={textColor}
                            fontSize="xl"
                            fontWeight="bold"
                            letterSpacing="wide"
                        >
                            {isEdit ? "Chỉnh sửa" : "Thêm mới"}
                        </Text>
                    </Box>

                    <Box
                        w="100%"
                        h="530px"
                        bg={formData.theme_color || "#1f2852"}
                    />

                    <Box
                        position="absolute"
                        w="100%"
                        h="360px"
                        top="40px"
                        zIndex={1}
                        overflow="hidden"
                        bg={"white"}
                    >
                        {templateBgUrl ? (
                            <Box
                                as="img"
                                src={templateBgUrl.url}
                                w="100%"
                                h="100%"
                                objectFit="cover"
                            />
                        ) : (
                            <Stack justify="center" h="100%" align="center" color="gray.400">
                                <Icon size="lg"><LuUpload /></Icon>
                                <Text fontSize="md" fontWeight="medium">Chưa tải lên ảnh nền</Text>
                            </Stack>
                        )}
                    </Box>

                    <Box
                        position="absolute"
                        w="215px"
                        h="215px"
                        top="225px"
                        right="80px"
                        bg="white"
                        zIndex={2}
                        overflow="hidden"
                        borderRadius="xl"
                        boxShadow="2xl"
                        border="4px solid white"
                    >
                        {templateImgUrl ? (
                            <Box
                                as="img"
                                src={templateImgUrl.url}
                                w="100%"
                                h="100%"
                                objectFit="cover"
                            />
                        ) : (
                            <Stack justify="center" h="100%" align="center" color="gray.400">
                                <Icon size="lg"><LuUpload /></Icon>
                                <Text fontSize="sm">Chưa tải lên ảnh</Text>
                            </Stack>
                        )}
                    </Box>

                    <Box
                        position="absolute"
                        top="415px"
                        left="50px"
                        zIndex={2}
                    >
                        <Text
                            color={"#C8AA6E"}
                            fontStyle={"italic"}
                            fontSize="lg"
                            letterSpacing="wide"
                        >
                            {formData.science_name || "Tên khoa học"}
                        </Text>
                        <Text
                            color={textColor}
                            fontSize="36px"
                            fontWeight="800"
                            lineHeight="1.2"
                            mt={1}
                        >
                            {formData.normal_name || "Tên thường gọi"}
                        </Text>
                    </Box>

                    <Box
                        w="100%"
                        bg="black"
                        py={2}
                    >
                        <Grid
                            minH="90px"
                            alignItems="center"
                            templateColumns="repeat(4, 1fr)"
                            gap={6}
                            px={10}
                        >
                            <GridItem
                                display="flex"
                                alignItems="center"
                                gap={3}
                            >
                                <Image
                                    src="/backgrounds/home/cell.png"
                                    boxSize="26px"
                                    alt="cell"
                                />
                                <Box>
                                    <Text
                                        fontSize="xs"
                                        color="white"
                                        fontWeight="bold"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                    >
                                        Loại Tế Bào
                                    </Text>
                                    <Text fontSize="sm" color="#A1A1AA" mt="2px">
                                        {
                                            TAXONOMY_OPTIONS.cell.find(
                                                o => o.value === formData.cell_type
                                            )?.label || "Chưa chọn"
                                        }
                                    </Text>
                                </Box>
                            </GridItem>

                            <GridItem
                                display="flex"
                                alignItems="center"
                                gap={3}
                            >
                                <Image
                                    src="/backgrounds/home/nutrition.png"
                                    boxSize="26px"
                                    alt="nutrition"
                                />
                                <Box>
                                    <Text
                                        fontSize="xs"
                                        fontWeight="bold"
                                        color="white"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                    >
                                        Loại Dinh Dưỡng
                                    </Text>
                                    <Text fontSize="sm" color="#A1A1AA" mt="2px">
                                        {
                                            TAXONOMY_OPTIONS.nutrition.find(
                                                o => o.value === formData.nutrition_mode
                                            )?.label || "Chưa chọn"
                                        }
                                    </Text>
                                </Box>
                            </GridItem>

                            <GridItem
                                display="flex"
                                alignItems="center"
                                gap={3}
                            >
                                <Image
                                    src="/backgrounds/home/reproduction.png"
                                    boxSize="26px"
                                    alt="reproduction"
                                />
                                <Box>
                                    <Text
                                        fontSize="xs"
                                        fontWeight="bold"
                                        color="white"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                    >
                                        Loại Sinh Sản
                                    </Text>
                                    <Text fontSize="sm" color="#A1A1AA" mt="2px">
                                        {
                                            TAXONOMY_OPTIONS.reproduction.find(
                                                o => o.value === formData.reproduction_type
                                            )?.label || "Chưa chọn"
                                        }
                                    </Text>
                                </Box>
                            </GridItem>

                            <GridItem
                                display="flex"
                                justifyContent="center"
                                alignItems="center"
                            >
                                <Image
                                    src="/backgrounds/home/earth-white.svg"
                                    maxH="65px"
                                    objectFit="contain"
                                    alt="Earth Logo"
                                />
                            </GridItem>
                        </Grid>
                    </Box>
                </Box>

                <Box w="100%">
                    {formData.description.map((block, index) => (
                        <CanvasBlock
                            key={block.id || index}
                            block={block}
                            index={index}
                            totalBlocks={formData.description.length}
                            isActive={activeBlockIndex === index}
                            selectedElementId={selectedElementId}
                            onSelectBlock={() => setActiveBlockIndex(index)}
                            onSelectElement={(elId) => setSelectedElementId(elId)}
                            onDeleteBlock={handleDeleteBlock}
                            onMoveBlock={handleMoveBlock}
                            onUpdateElement={(elId, updates) => handleUpdateElement(index, elId, updates)}
                            onDeleteElement={(elId) => handleDeleteElement(index, elId)}
                        />
                    ))}
                </Box>
            </Box>

            <Box
                flex="2"
                position="sticky"
                top="60px"
                h="calc(100vh - 60px)"
                overflowY="auto"
                bg={isDark ? "#161b22" : "#ffffff"}
                color={isDark ? "#ffffff" : "#000000"}
                borderLeft="1px solid"
                borderColor={isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)"}
                p={4}
                borderRadius="0"
            >
                <Text fontSize="sm" fontWeight="900" mb={4} textTransform="uppercase" letterSpacing="wider" textAlign="center">
                    Thanh Công Cụ
                </Text>

                <Separator borderColor={isDark ? "whiteAlpha.200" : "gray.200"} />

                <Box py={2} px={1}>
                    <HStack mb={2} spacing={1.5} flexWrap="wrap">
                        <Box
                            px={2} py={0.5}
                            bg="black" color="white"
                            fontSize="9px" fontWeight="900"
                            textTransform="uppercase" letterSpacing="0.5px"
                        >
                            {selectedLevel?.name}
                        </Box>
                        {selectedLevel?.englishName && (
                            <Box
                                px={2} py={0.5}
                                border="2px solid black"
                                fontSize="9px" fontWeight="700"
                                color="gray.600"
                                textTransform="uppercase" letterSpacing="0.5px"
                            >
                                {selectedLevel.englishName}
                            </Box>
                        )}
                    </HStack>

                    <VStack spacing={3} align="stretch">
                        {/* Tên thường gọi */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Tên thường gọi
                            </Text>
                            <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                {/* Bóng đen */}
                                <Box
                                    position="absolute"
                                    top="3px" left="-3px"
                                    w="100%" h="100%"
                                    bg={isDark ? "white" : "black"}
                                    zIndex={1}
                                />
                                {/* Input nổi */}
                                <Box
                                    position="relative"
                                    zIndex={2}
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    px={2.5}
                                    h="36px"
                                    display="flex"
                                    alignItems="center"
                                    transition="transform 0.15s ease-in-out"
                                    _hover={{ transform: "translate(-3px, 2px)" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                >
                                    <Input
                                        placeholder="Nhập tên thường gọi..."
                                        value={formData.normal_name}
                                        onChange={e => handleChange("normal_name", e.target.value)}
                                        border="none"
                                        outline="none"
                                        boxShadow="none"
                                        fontSize="xs"
                                        fontWeight="700"
                                        color={isDark ? "white" : "black"}
                                        px={0}
                                        h="100%"
                                        borderRadius="0"
                                        _placeholder={{ color: isDark ? "gray.500" : "gray.400", fontWeight: "normal" }}
                                        _focus={{ boxShadow: "none", outline: "none" }}
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {/* Tên khoa học */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Tên khoa học
                            </Text>
                            <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                {/* Bóng đen */}
                                <Box
                                    position="absolute"
                                    top="3px" left="-3px"
                                    w="100%" h="100%"
                                    bg={isDark ? "white" : "black"}
                                    zIndex={1}
                                />
                                {/* Input nổi */}
                                <Box
                                    position="relative"
                                    zIndex={2}
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    px={2.5}
                                    h="36px"
                                    display="flex"
                                    alignItems="center"
                                    transition="transform 0.15s ease-in-out"
                                    _hover={{ transform: "translate(-3px, 3px)" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                >
                                    <Input
                                        placeholder="Nhập tên khoa học..."
                                        value={formData.science_name}
                                        onChange={e => handleChange("science_name", e.target.value)}
                                        border="none"
                                        outline="none"
                                        boxShadow="none"
                                        fontSize="xs"
                                        fontWeight="700"
                                        fontStyle="italic"
                                        color={isDark ? "#C8AA6E" : "black"}
                                        px={0}
                                        h="100%"
                                        borderRadius="0"
                                        _placeholder={{ color: isDark ? "gray.500" : "gray.400", fontWeight: "normal", fontStyle: "italic" }}
                                        _focus={{ boxShadow: "none", outline: "none" }}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    </VStack>

                    <VStack spacing={3} align="stretch" mt={3}>

                        {/* Ảnh đại diện */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Ảnh đại diện
                            </Text>
                            <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                <Box
                                    position="absolute"
                                    top="3px" left="-3px"
                                    w="100%" h="100%"
                                    bg={isDark ? "white" : "black"}
                                    zIndex={1}
                                />
                                <Box
                                    position="relative"
                                    zIndex={2}
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    px={2.5}
                                    h="36px"
                                    display="flex"
                                    alignItems="center"
                                    transition="transform 0.15s ease-in-out"
                                    _hover={{ transform: "translate(-3px, 2px)", cursor: "pointer" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                    onClick={() => imgInputRef.current.click()}
                                >
                                    <Text
                                        fontSize="xs"
                                        fontWeight={templateImgUrl ? "700" : "normal"}
                                        fontStyle={templateImgUrl ? "normal" : "italic"}
                                        color={
                                            templateImgUrl
                                                ? (isDark ? "white" : "black")
                                                : (isDark ? "gray.500" : "gray.400")
                                        }
                                        overflow="hidden"
                                        whiteSpace="nowrap"
                                        textOverflow="ellipsis"
                                    >
                                        {templateImgUrl
                                            ? templateImgUrl.name
                                            : "Chọn ảnh đại diện..."
                                        }
                                    </Text>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        ref={imgInputRef}
                                        display="none"
                                        onChange={e => handleImageChange(e, setTemplateImgUrl)}
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {/* Ảnh nền */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Ảnh nền
                            </Text>
                            <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                <Box
                                    position="absolute"
                                    top="3px" left="-3px"
                                    w="100%" h="100%"
                                    bg={isDark ? "white" : "black"}
                                    zIndex={1}
                                />
                                <Box
                                    position="relative"
                                    zIndex={2}
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    px={2.5}
                                    h="36px"
                                    display="flex"
                                    alignItems="center"
                                    transition="transform 0.15s ease-in-out"
                                    _hover={{ transform: "translate(-3px, 2px)", cursor: "pointer" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                    onClick={() => bgInputRef.current.click()}
                                >
                                    <Text
                                        fontSize="xs"
                                        fontWeight={templateBgUrl ? "700" : "normal"}
                                        fontStyle={templateBgUrl ? "normal" : "italic"}
                                        color={
                                            templateBgUrl
                                                ? (isDark ? "white" : "black")
                                                : (isDark ? "gray.500" : "gray.400")
                                        }
                                        overflow="hidden"
                                        whiteSpace="nowrap"
                                        textOverflow="ellipsis"
                                    >
                                        {templateBgUrl
                                            ? templateBgUrl.name
                                            : "Chọn ảnh nền..."
                                        }
                                    </Text>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        ref={bgInputRef}
                                        display="none"
                                        onChange={e => handleImageChange(e, setTemplateBgUrl)}
                                    />
                                </Box>
                            </Box>
                        </Box>

                    </VStack>

                    {/* 3 trường thuộc tính sinh học */}
                    <VStack spacing={4} align="stretch" mt={4}>

                        {/* Loại Tế Bào */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Loại Tế Bào
                            </Text>
                            <HStack spacing={2}>
                                {TAXONOMY_OPTIONS.cell.map(opt => {
                                    const isSelected = formData.cell_type === opt.value;
                                    return (
                                        <Box
                                            key={opt.value}
                                            position="relative"
                                            ml="3px"
                                            flex={1}
                                            cursor="pointer"
                                            onClick={() => handleChange("cell_type", opt.value)}
                                        >
                                            {/* Bóng */}
                                            <Box
                                                position="absolute"
                                                top="3px" left="-3px"
                                                w="100%" h="100%"
                                                bg={isDark ? "white" : "black"}
                                                zIndex={1}
                                            />
                                            {/* Ô chọn */}
                                            <Box
                                                position="relative"
                                                zIndex={2}
                                                h="30px"
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="center"
                                                border={isDark ? "2px solid white" : "2px solid black"}
                                                bg={isSelected ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                color={isSelected ? "white" : (isDark ? "white" : "black")}
                                                transform={isSelected ? "translate(-3px, 3px)" : "none"}
                                                transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                                _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                            >
                                                <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.5px">
                                                    {opt.label}
                                                </Text>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </HStack>
                        </Box>

                        {/* Chế Độ Dinh Dưỡng */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Chế Độ Dinh Dưỡng
                            </Text>
                            <HStack spacing={2}>
                                {TAXONOMY_OPTIONS.nutrition.map(opt => {
                                    const isSelected = formData.nutrition_mode === opt.value;
                                    return (
                                        <Box
                                            key={opt.value}
                                            position="relative"
                                            ml="3px"
                                            flex={1}
                                            cursor="pointer"
                                            onClick={() => handleChange("nutrition_mode", opt.value)}
                                        >
                                            <Box
                                                position="absolute"
                                                top="3px" left="-3px"
                                                w="100%" h="100%"
                                                bg={isDark ? "white" : "black"}
                                                zIndex={1}
                                            />
                                            <Box
                                                position="relative"
                                                zIndex={2}
                                                h="30px"
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="center"
                                                border={isDark ? "2px solid white" : "2px solid black"}
                                                bg={isSelected ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                color={isSelected ? "white" : (isDark ? "white" : "black")}
                                                transform={isSelected ? "translate(-3px, 3px)" : "none"}
                                                transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                                _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                            >
                                                <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.5px">
                                                    {opt.label}
                                                </Text>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </HStack>
                        </Box>

                        {/* Hình Thức Sinh Sản */}
                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Hình Thức Sinh Sản
                            </Text>
                            <HStack spacing={2}>
                                {TAXONOMY_OPTIONS.reproduction.map(opt => {
                                    const isSelected = formData.reproduction_type === opt.value;
                                    return (
                                        <Box
                                            key={opt.value}
                                            position="relative"
                                            ml="3px"
                                            flex={1}
                                            cursor="pointer"
                                            onClick={() => handleChange("reproduction_type", opt.value)}
                                        >
                                            <Box
                                                position="absolute"
                                                top="3px" left="-3px"
                                                w="100%" h="100%"
                                                bg={isDark ? "white" : "black"}
                                                zIndex={1}
                                            />
                                            <Box
                                                position="relative"
                                                zIndex={2}
                                                h="30px"
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="center"
                                                border={isDark ? "2px solid white" : "2px solid black"}
                                                bg={isSelected ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                color={isSelected ? "white" : (isDark ? "white" : "black")}
                                                transform={isSelected ? "translate(-3px, 3px)" : "none"}
                                                transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                                _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                            >
                                                <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.5px">
                                                    {opt.label}
                                                </Text>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </HStack>
                        </Box>

                    </VStack>

                    <Separator my={4} borderColor={isDark ? "whiteAlpha.200" : "gray.200"} />

                    <VStack spacing={3} align="stretch">
                        <Text
                            fontSize="9px" fontWeight="900"
                            textTransform="uppercase" letterSpacing="0.8px"
                            color={isDark ? "gray.400" : "gray.500"}
                        >
                            Quản Lý Block
                        </Text>

                        <Box
                            position="relative"
                            ml="3px"
                            w="calc(100% - 3px)"
                            cursor="pointer"
                            onClick={handleAddBlock}
                        >
                            <Box
                                position="absolute"
                                top="3px" left="-3px"
                                w="100%" h="100%"
                                bg={isDark ? "white" : "black"}
                                zIndex={1}
                            />
                            <Flex
                                position="relative"
                                zIndex={2}
                                h="36px"
                                align="center"
                                justify="center"
                                gap={1.5}
                                border={isDark ? "2px solid white" : "2px solid black"}
                                bg={isDark ? "#141e33" : "white"}
                                color={isDark ? "white" : "black"}
                                transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                            >
                                <Icon as={LuPlus} boxSize={3.5} />
                                <Text fontSize="10px" fontWeight="900" textTransform="uppercase" letterSpacing="0.5px">
                                    Thêm Block Mới
                                </Text>
                            </Flex>
                        </Box>

                        {formData.description[activeBlockIndex] && (
                            <HStack spacing={2} align="flex-end">
                                <Box flex={1}>
                                    <Text
                                        fontSize="9px" fontWeight="900"
                                        textTransform="uppercase" letterSpacing="0.8px"
                                        color={isDark ? "gray.400" : "gray.500"}
                                        mb={1.5}
                                    >
                                        Màu nền Block {activeBlockIndex + 1}
                                    </Text>
                                    <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                        <Box
                                            position="absolute"
                                            top="3px" left="-3px"
                                            w="100%" h="100%"
                                            bg={isDark ? "white" : "black"}
                                            zIndex={1}
                                        />
                                        <Flex
                                            position="relative"
                                            zIndex={2}
                                            h="34px"
                                            px={2}
                                            align="center"
                                            gap={2}
                                            border={isDark ? "2px solid white" : "2px solid black"}
                                            bg={isDark ? "#141e33" : "white"}
                                        >
                                            <Input
                                                type="color"
                                                value={formData.description[activeBlockIndex].bg_color || "#ffffff"}
                                                onChange={e => handleUpdateBlock(activeBlockIndex, "bg_color", e.target.value)}
                                                w="22px"
                                                h="22px"
                                                p={0}
                                                border="none"
                                                cursor="pointer"
                                                bg="transparent"
                                            />
                                            <Text fontSize="xs" fontWeight="700" fontFamily="mono">
                                                {formData.description[activeBlockIndex].bg_color || "#ffffff"}
                                            </Text>
                                        </Flex>
                                    </Box>
                                </Box>

                                <Box
                                    position="relative"
                                    ml="3px"
                                    cursor="pointer"
                                    onClick={() => handleDeleteBlock(activeBlockIndex)}
                                    title="Xóa Block đang chọn"
                                >
                                    <Box
                                        position="absolute"
                                        top="3px" left="-3px"
                                        w="100%" h="100%"
                                        bg={isDark ? "white" : "black"}
                                        zIndex={1}
                                    />
                                    <Flex
                                        position="relative"
                                        zIndex={2}
                                        w="34px"
                                        h="34px"
                                        align="center"
                                        justify="center"
                                        border={isDark ? "2px solid white" : "2px solid black"}
                                        bg={isDark ? "#141e33" : "white"}
                                        color="#E53E3E"
                                        transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                        _hover={{ transform: "translate(-3px, 3px)", bg: "#E53E3E", color: "white" }}
                                    >
                                        <Icon as={LuTrash2} boxSize={4} />
                                    </Flex>
                                </Box>
                            </HStack>
                        )}

                        {formData.description.length > 1 && formData.description[activeBlockIndex] && (
                            <HStack spacing={2}>
                                {[
                                    {
                                        label: "Đẩy lên",
                                        icon: LuArrowUp,
                                        disabled: activeBlockIndex === 0,
                                        onClick: () => handleMoveBlock(activeBlockIndex, -1)
                                    },
                                    {
                                        label: "Đẩy xuống",
                                        icon: LuArrowDown,
                                        disabled: activeBlockIndex >= formData.description.length - 1,
                                        onClick: () => handleMoveBlock(activeBlockIndex, 1)
                                    }
                                ].map((moveBtn) => (
                                    <Box
                                        key={moveBtn.label}
                                        position="relative"
                                        ml="3px"
                                        flex={1}
                                        opacity={moveBtn.disabled ? 0.45 : 1}
                                        cursor={moveBtn.disabled ? "not-allowed" : "pointer"}
                                        onClick={() => {
                                            if (!moveBtn.disabled) moveBtn.onClick();
                                        }}
                                    >
                                        <Box
                                            position="absolute"
                                            top="3px" left="-3px"
                                            w="100%" h="100%"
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
                                            _hover={moveBtn.disabled ? undefined : { transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                        >
                                            <Icon as={moveBtn.icon} boxSize={3.5} />
                                            <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.4px">
                                                {moveBtn.label}
                                            </Text>
                                        </Flex>
                                    </Box>
                                ))}
                            </HStack>
                        )}

                        <Box pt={1}>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Thêm Phần Tử Vào Block
                            </Text>
                            <Input
                                type="file"
                                accept="image/*"
                                ref={blockImgInputRef}
                                display="none"
                                onChange={handleBlockImageSelect}
                            />
                            <HStack spacing={2}>
                                {[
                                    { label: "Tiêu đề", icon: LuHeading, onClick: () => handleAddElement("heading") },
                                    { label: "Văn bản", icon: LuType, onClick: () => handleAddElement("text") },
                                    { label: "Ảnh", icon: LuImage, onClick: () => blockImgInputRef.current?.click() }
                                ].map((btn) => (
                                    <Box
                                        key={btn.label}
                                        position="relative"
                                        ml="3px"
                                        flex={1}
                                        cursor="pointer"
                                        onClick={btn.onClick}
                                    >
                                        <Box
                                            position="absolute"
                                            top="3px" left="-3px"
                                            w="100%" h="100%"
                                            bg={isDark ? "white" : "black"}
                                            zIndex={1}
                                        />
                                        <Flex
                                            position="relative"
                                            zIndex={2}
                                            h="36px"
                                            px={1}
                                            align="center"
                                            justify="center"
                                            gap={1}
                                            border={isDark ? "2px solid white" : "2px solid black"}
                                            bg={isDark ? "#141e33" : "white"}
                                            color={isDark ? "white" : "black"}
                                            transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                            _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                        >
                                            <Icon as={btn.icon} boxSize={3.5} />
                                            <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.4px">
                                                {btn.label}
                                            </Text>
                                        </Flex>
                                    </Box>
                                ))}
                            </HStack>
                        </Box>
                    </VStack>

                    {selectedElement && (
                        <>
                            <Separator my={4} borderColor={isDark ? "whiteAlpha.200" : "gray.200"} />

                            <VStack spacing={3} align="stretch">
                                <Flex align="center" justify="space-between">
                                    <Text
                                        fontSize="9px" fontWeight="900"
                                        textTransform="uppercase" letterSpacing="0.8px"
                                        color="#38A169"
                                    >
                                        Chỉnh Sửa: {selectedElement.type === "heading" ? "Tiêu đề" : selectedElement.type === "text" ? "Văn bản" : "Hình ảnh"}
                                    </Text>
                                    <Box
                                        as="button"
                                        type="button"
                                        px={2}
                                        py={0.5}
                                        border={isDark ? "2px solid white" : "2px solid black"}
                                        bg={isDark ? "#141e33" : "white"}
                                        color="#E53E3E"
                                        fontSize="9px"
                                        fontWeight="900"
                                        textTransform="uppercase"
                                        cursor="pointer"
                                        _hover={{ bg: "#E53E3E", color: "white" }}
                                        onClick={() => handleDeleteElement(activeBlockIndex, selectedElement.id)}
                                    >
                                        Xóa
                                    </Box>
                                </Flex>

                                {(selectedElement.type === "heading" || selectedElement.type === "text") ? (
                                    <>
                                        <Box>
                                            <Text
                                                fontSize="9px" fontWeight="900"
                                                textTransform="uppercase" letterSpacing="0.8px"
                                                color={isDark ? "gray.400" : "gray.500"}
                                                mb={1.5}
                                            >
                                                Nội dung
                                            </Text>
                                            <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                                <Box
                                                    position="absolute"
                                                    top="3px" left="-3px"
                                                    w="100%" h="100%"
                                                    bg={isDark ? "white" : "black"}
                                                    zIndex={1}
                                                />
                                                <Box
                                                    position="relative"
                                                    zIndex={2}
                                                    border={isDark ? "2px solid white" : "2px solid black"}
                                                    bg={isDark ? "#141e33" : "white"}
                                                    p={2}
                                                >
                                                    <Textarea
                                                        value={selectedElement.content || ""}
                                                        onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { content: e.target.value })}
                                                        rows={3}
                                                        p={0}
                                                        border="none"
                                                        outline="none"
                                                        boxShadow="none"
                                                        fontSize="xs"
                                                        fontWeight="600"
                                                        borderRadius="0"
                                                        _focus={{ boxShadow: "none", outline: "none" }}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>

                                        <HStack spacing={2}>
                                            <Box flex={1}>
                                                <Text
                                                    fontSize="9px" fontWeight="900"
                                                    textTransform="uppercase" letterSpacing="0.8px"
                                                    color={isDark ? "gray.400" : "gray.500"}
                                                    mb={1.5}
                                                >
                                                    Cỡ chữ (px)
                                                </Text>
                                                <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                                    <Box
                                                        position="absolute"
                                                        top="3px" left="-3px"
                                                        w="100%" h="100%"
                                                        bg={isDark ? "white" : "black"}
                                                        zIndex={1}
                                                    />
                                                    <Box
                                                        position="relative"
                                                        zIndex={2}
                                                        h="34px"
                                                        px={2}
                                                        display="flex"
                                                        alignItems="center"
                                                        border={isDark ? "2px solid white" : "2px solid black"}
                                                        bg={isDark ? "#141e33" : "white"}
                                                    >
                                                        <Input
                                                            type="number"
                                                            min={10}
                                                            max={120}
                                                            value={selectedElement.fontSize || 16}
                                                            onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { fontSize: Number(e.target.value) || 12 })}
                                                            border="none"
                                                            outline="none"
                                                            boxShadow="none"
                                                            p={0}
                                                            h="100%"
                                                            fontSize="xs"
                                                            fontWeight="700"
                                                            _focus={{ boxShadow: "none", outline: "none" }}
                                                        />
                                                    </Box>
                                                </Box>
                                            </Box>

                                            <Box flex={1}>
                                                <Text
                                                    fontSize="9px" fontWeight="900"
                                                    textTransform="uppercase" letterSpacing="0.8px"
                                                    color={isDark ? "gray.400" : "gray.500"}
                                                    mb={1.5}
                                                >
                                                    Màu chữ
                                                </Text>
                                                <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                                    <Box
                                                        position="absolute"
                                                        top="3px" left="-3px"
                                                        w="100%" h="100%"
                                                        bg={isDark ? "white" : "black"}
                                                        zIndex={1}
                                                    />
                                                    <Flex
                                                        position="relative"
                                                        zIndex={2}
                                                        h="34px"
                                                        px={2}
                                                        align="center"
                                                        gap={2}
                                                        border={isDark ? "2px solid white" : "2px solid black"}
                                                        bg={isDark ? "#141e33" : "white"}
                                                    >
                                                        <Input
                                                            type="color"
                                                            value={selectedElement.color || "#0f172a"}
                                                            onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { color: e.target.value })}
                                                            w="20px"
                                                            h="20px"
                                                            p={0}
                                                            border="none"
                                                            cursor="pointer"
                                                            bg="transparent"
                                                        />
                                                        <Text fontSize="10px" fontWeight="700" fontFamily="mono">
                                                            {selectedElement.color || "#0f172a"}
                                                        </Text>
                                                    </Flex>
                                                </Box>
                                            </Box>
                                        </HStack>

                                        <Box>
                                            <Text
                                                fontSize="9px" fontWeight="900"
                                                textTransform="uppercase" letterSpacing="0.8px"
                                                color={isDark ? "gray.400" : "gray.500"}
                                                mb={1.5}
                                            >
                                                Định dạng & Căn lề
                                            </Text>
                                            <HStack spacing={1.5}>
                                                {[
                                                    { value: "left", icon: LuAlignLeft },
                                                    { value: "center", icon: LuAlignCenter },
                                                    { value: "right", icon: LuAlignRight }
                                                ].map((alignOpt) => {
                                                    const active = (selectedElement.textAlign || "left") === alignOpt.value;
                                                    return (
                                                        <Flex
                                                            key={alignOpt.value}
                                                            flex={1}
                                                            h="30px"
                                                            align="center"
                                                            justify="center"
                                                            cursor="pointer"
                                                            border={isDark ? "2px solid white" : "2px solid black"}
                                                            bg={active ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                            color={active ? "white" : (isDark ? "white" : "black")}
                                                            onClick={() => handleUpdateElement(activeBlockIndex, selectedElement.id, { textAlign: alignOpt.value })}
                                                        >
                                                            <Icon as={alignOpt.icon} boxSize={3.5} />
                                                        </Flex>
                                                    );
                                                })}

                                                <Flex
                                                    flex={1}
                                                    h="30px"
                                                    align="center"
                                                    justify="center"
                                                    cursor="pointer"
                                                    border={isDark ? "2px solid white" : "2px solid black"}
                                                    bg={Number(selectedElement.fontWeight) >= 700 ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                    color={Number(selectedElement.fontWeight) >= 700 ? "white" : (isDark ? "white" : "black")}
                                                    onClick={() => handleUpdateElement(activeBlockIndex, selectedElement.id, {
                                                        fontWeight: Number(selectedElement.fontWeight) >= 700 ? "400" : "800"
                                                    })}
                                                >
                                                    <Icon as={LuBold} boxSize={3.5} />
                                                </Flex>

                                                <Flex
                                                    flex={1}
                                                    h="30px"
                                                    align="center"
                                                    justify="center"
                                                    cursor="pointer"
                                                    border={isDark ? "2px solid white" : "2px solid black"}
                                                    bg={selectedElement.fontStyle === "italic" ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                    color={selectedElement.fontStyle === "italic" ? "white" : (isDark ? "white" : "black")}
                                                    onClick={() => handleUpdateElement(activeBlockIndex, selectedElement.id, {
                                                        fontStyle: selectedElement.fontStyle === "italic" ? "normal" : "italic"
                                                    })}
                                                >
                                                    <Icon as={LuItalic} boxSize={3.5} />
                                                </Flex>
                                            </HStack>
                                        </Box>
                                    </>
                                ) : (
                                    <>
                                        <Box>
                                            <Text
                                                fontSize="9px" fontWeight="900"
                                                textTransform="uppercase" letterSpacing="0.8px"
                                                color={isDark ? "gray.400" : "gray.500"}
                                                mb={1.5}
                                            >
                                                Hình ảnh đang chọn
                                            </Text>
                                            <Input
                                                type="file"
                                                accept="image/*"
                                                ref={replaceImgInputRef}
                                                display="none"
                                                onChange={handleReplaceImageSelect}
                                            />
                                            <Box
                                                position="relative"
                                                ml="3px"
                                                w="calc(100% - 3px)"
                                                cursor="pointer"
                                                onClick={() => replaceImgInputRef.current?.click()}
                                            >
                                                <Box
                                                    position="absolute"
                                                    top="3px" left="-3px"
                                                    w="100%" h="100%"
                                                    bg={isDark ? "white" : "black"}
                                                    zIndex={1}
                                                />
                                                <Flex
                                                    position="relative"
                                                    zIndex={2}
                                                    h="34px"
                                                    px={2.5}
                                                    align="center"
                                                    justify="space-between"
                                                    border={isDark ? "2px solid white" : "2px solid black"}
                                                    bg={isDark ? "#141e33" : "white"}
                                                >
                                                    <Text fontSize="xs" fontWeight="700" isTruncated>
                                                        {selectedElement.fileName || "Đổi hình ảnh..."}
                                                    </Text>
                                                    <Text fontSize="9px" fontWeight="900" color="#38A169" textTransform="uppercase" flexShrink={0} ml={2}>
                                                        Đổi ảnh
                                                    </Text>
                                                </Flex>
                                            </Box>
                                        </Box>

                                        <HStack spacing={2}>
                                            <Box flex={1}>
                                                <Text
                                                    fontSize="9px" fontWeight="900"
                                                    textTransform="uppercase" letterSpacing="0.8px"
                                                    color={isDark ? "gray.400" : "gray.500"}
                                                    mb={1.5}
                                                >
                                                    Bo góc (px)
                                                </Text>
                                                <Box position="relative" ml="3px" w="calc(100% - 3px)">
                                                    <Box
                                                        position="absolute"
                                                        top="3px" left="-3px"
                                                        w="100%" h="100%"
                                                        bg={isDark ? "white" : "black"}
                                                        zIndex={1}
                                                    />
                                                    <Box
                                                        position="relative"
                                                        zIndex={2}
                                                        h="34px"
                                                        px={2}
                                                        display="flex"
                                                        alignItems="center"
                                                        border={isDark ? "2px solid white" : "2px solid black"}
                                                        bg={isDark ? "#141e33" : "white"}
                                                    >
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            max={200}
                                                            value={selectedElement.borderRadius ?? 0}
                                                            onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { borderRadius: Math.max(0, Number(e.target.value) || 0) })}
                                                            border="none"
                                                            outline="none"
                                                            boxShadow="none"
                                                            p={0}
                                                            h="100%"
                                                            fontSize="xs"
                                                            fontWeight="700"
                                                            _focus={{ boxShadow: "none", outline: "none" }}
                                                        />
                                                    </Box>
                                                </Box>
                                            </Box>

                                            <Box flex={1}>
                                                <Text
                                                    fontSize="9px" fontWeight="900"
                                                    textTransform="uppercase" letterSpacing="0.8px"
                                                    color={isDark ? "gray.400" : "gray.500"}
                                                    mb={1.5}
                                                >
                                                    Hiển thị
                                                </Text>
                                                <HStack spacing={1}>
                                                    {[
                                                        { value: "cover", label: "Cover" },
                                                        { value: "contain", label: "Contain" }
                                                    ].map((fitOpt) => {
                                                        const active = (selectedElement.objectFit || "cover") === fitOpt.value;
                                                        return (
                                                            <Flex
                                                                key={fitOpt.value}
                                                                flex={1}
                                                                h="34px"
                                                                align="center"
                                                                justify="center"
                                                                cursor="pointer"
                                                                border={isDark ? "2px solid white" : "2px solid black"}
                                                                bg={active ? "#38A169" : (isDark ? "#141e33" : "white")}
                                                                color={active ? "white" : (isDark ? "white" : "black")}
                                                                onClick={() => handleUpdateElement(activeBlockIndex, selectedElement.id, { objectFit: fitOpt.value })}
                                                            >
                                                                <Text fontSize="9px" fontWeight="900" textTransform="uppercase">
                                                                    {fitOpt.label}
                                                                </Text>
                                                            </Flex>
                                                        );
                                                    })}
                                                </HStack>
                                            </Box>
                                        </HStack>
                                    </>
                                )}

                                <Box>
                                    <Text
                                        fontSize="9px" fontWeight="900"
                                        textTransform="uppercase" letterSpacing="0.8px"
                                        color={isDark ? "gray.400" : "gray.500"}
                                        mb={1.5}
                                    >
                                        Vị trí & Kích thước (%)
                                    </Text>
                                    <Grid templateColumns={selectedElement.type === "image" ? "repeat(4, 1fr)" : "repeat(3, 1fr)"} gap={1.5}>
                                        {[
                                            { label: "X", key: "x", max: 100 },
                                            { label: "Y", key: "y", max: 100 },
                                            { label: "Rộng", key: "width", max: 100 },
                                            ...(selectedElement.type === "image" ? [{ label: "Cao", key: "height", max: 100 }] : [])
                                        ].map((metric) => (
                                            <Box key={metric.key}>
                                                <Text fontSize="8px" fontWeight="800" color="gray.500" mb={0.5}>
                                                    {metric.label}
                                                </Text>
                                                <Box
                                                    border={isDark ? "2px solid white" : "2px solid black"}
                                                    bg={isDark ? "#141e33" : "white"}
                                                    px={1.5}
                                                    h="30px"
                                                    display="flex"
                                                    alignItems="center"
                                                >
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        max={metric.max}
                                                        step={0.5}
                                                        value={selectedElement[metric.key] ?? 0}
                                                        onChange={(e) => {
                                                            const val = Math.max(0, Math.min(metric.max, Number(e.target.value) || 0));
                                                            handleUpdateElement(activeBlockIndex, selectedElement.id, { [metric.key]: val });
                                                        }}
                                                        border="none"
                                                        outline="none"
                                                        boxShadow="none"
                                                        p={0}
                                                        h="100%"
                                                        fontSize="11px"
                                                        fontWeight="700"
                                                        _focus={{ boxShadow: "none", outline: "none" }}
                                                    />
                                                </Box>
                                            </Box>
                                        ))}
                                    </Grid>
                                </Box>
                            </VStack>
                        </>
                    )}
                </Box>
            </Box>
        </Flex>
    );
}