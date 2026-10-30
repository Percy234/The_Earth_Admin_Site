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
                </Box>
            </Box>
        </Flex>
    );
}