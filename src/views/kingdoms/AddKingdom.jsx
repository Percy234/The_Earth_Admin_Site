import { useState, useEffect } from "react";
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
    Separator
} from "@chakra-ui/react";
import { LuUpload } from "react-icons/lu";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { TAXONOMY_OPTIONS, TAXONOMY_LEVELS } from "../../config/data.config";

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

    const [formData, setFormData] = useState({
        normal_name: "",
        science_name: "",
        taxonomy_level: "kingdom",
        cell_type: "",
        nutrition_mode: "",
        reproduction_type: "",
        theme_color: "#1f2852",
        description: []
    });

    const selectedLevel = TAXONOMY_LEVELS.find(l => l.value === formData.taxonomy_level);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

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
                                src={templateBgUrl}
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
                                src={templateImgUrl}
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

                <Box p={6}>
                </Box>
            </Box>

            <Box
                flex="2"
                minH="100%"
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

                    {/* 2 trường ảnh */}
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
                                    _hover={{ transform: "translate(-3px, 2Spx)" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                >
                                    <Input
                                        placeholder="Ảnh đại diện..."
                                        value={templateImgUrl || ""}
                                        onChange={e => setTemplateImgUrl(e.target.value || null)}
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
                                    _hover={{ transform: "translate(-3px, 2px)" }}
                                    _focusWithin={{ transform: "translate(-3px, 3px)" }}
                                >
                                    <Input
                                        placeholder="Ảnh nền..."
                                        value={templateBgUrl || ""}
                                        onChange={e => setTemplateBgUrl(e.target.value || null)}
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
                </Box>
            </Box>
        </Flex>
    );
}