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
    LuArrowDown,
    LuSave,
    LuGrid3X3,
    LuMagnet,
    LuCopy,
    LuAlignHorizontalJustifyCenter,
    LuAlignVerticalJustifyCenter
} from "react-icons/lu";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { TAXONOMY_OPTIONS, TAXONOMY_LEVELS } from "../../config/data.config";
import APP_CONFIG from "../../config/app.config";
import KINGDOM_API from "../../services/kingdom.api";
import { toaster } from "../../components/ui/Toaster";
import CanvasBlock from "../../components/form/CanvasBlock";

const resolveMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http") || url.startsWith("blob:")) return url;
    return `${APP_CONFIG.BASE_API}/${url}`;
};

const createDefaultBlock = () => ({
    id: `block_${Date.now()}`,
    block_type: "canvas",
    bg_color: "#ffffff",
    height: 680,
    elements: []
});

const normalizeHexColor = (val, fallback) => {
    if (typeof val !== "string") return fallback;
    const trimmed = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
        return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
    }
    return fallback;
};

const rescaleElementsForHeight = (elements, oldHeight, newHeight) => {
    if (!Array.isArray(elements) || !oldHeight || !newHeight || oldHeight === newHeight) {
        return elements || [];
    }
    const ratio = oldHeight / newHeight;
    return elements.map((el) => {
        if (el.type === "image") {
            const nextH = Math.max(4, Math.min(100, +((el.height ?? 30) * ratio).toFixed(2)));
            const nextY = Math.max(0, Math.min(100 - nextH, +((el.y ?? 0) * ratio).toFixed(2)));
            return { ...el, y: nextY, height: nextH };
        }
        const nextY = Math.max(0, Math.min(95, +((el.y ?? 0) * ratio).toFixed(2)));
        return { ...el, y: nextY };
    });
};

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
                name: file.name,
                file
            });
        }
        e.target.value = "";
    }

    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    const [selectedElementId, setSelectedElementId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [blockHeightInput, setBlockHeightInput] = useState("680");
    const [showGrid, setShowGrid] = useState(false);
    const [snapEnabled, setSnapEnabled] = useState(true);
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
        thumbnail_url: null,
        background_url: null,
        description: [createDefaultBlock()]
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
            height: 680,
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

    const handleResizeBlock = (index, nextHeight, nextElements) => {
        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) =>
                idx === index ? { ...blk, height: nextHeight, elements: nextElements } : blk
            );
            return { ...prev, description: nextDesc };
        });
    };

    const handleSetBlockHeight = (index, targetHeight) => {
        const parsed = Number(targetHeight);
        if (Number.isNaN(parsed)) return;
        const clamped = Math.max(240, Math.min(2400, Math.round(parsed)));
        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) => {
                if (idx !== index) return blk;
                const oldHeight = blk.height || 680;
                return {
                    ...blk,
                    height: clamped,
                    elements: rescaleElementsForHeight(blk.elements, oldHeight, clamped)
                };
            });
            return { ...prev, description: nextDesc };
        });
        setBlockHeightInput(String(clamped));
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

    const handleDuplicateElement = (blockIdx, elementId) => {
        const targetBlock = formData.description[blockIdx];
        const source = targetBlock?.elements?.find(el => el.id === elementId);
        if (!source) return;

        const newId = `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const sourceW = source.width ?? 30;
        const sourceX = source.x ?? 10;
        const sourceY = source.y ?? 10;
        const canPlaceRight = sourceX + sourceW + 1 <= 100 - sourceW;
        const nextX = canPlaceRight
            ? +(sourceX + sourceW + 1).toFixed(2)
            : Math.min(Math.max(0, 100 - sourceW), +(sourceX + 3).toFixed(2));
        const nextY = canPlaceRight
            ? sourceY
            : Math.min(source.type === "image" ? Math.max(0, 100 - (source.height ?? 30)) : 95, +(sourceY + 4).toFixed(2));

        const cloned = {
            ...source,
            id: newId,
            x: nextX,
            y: nextY
        };

        setFormData(prev => {
            const nextDesc = prev.description.map((blk, idx) => {
                if (idx !== blockIdx) return blk;
                return {
                    ...blk,
                    elements: [...(blk.elements || []), cloned]
                };
            });
            return { ...prev, description: nextDesc };
        });
        setSelectedElementId(newId);
    };

    const activeBlock = formData.description[activeBlockIndex];
    const selectedElement = activeBlock?.elements?.find(el => el.id === selectedElementId) || null;

    const handleCenterElement = (axis) => {
        if (!selectedElement) return;
        if (axis === "x") {
            const nextX = +Math.max(0, (100 - (selectedElement.width ?? 30)) / 2).toFixed(2);
            handleUpdateElement(activeBlockIndex, selectedElement.id, { x: nextX });
            return;
        }
        let elHeightPct = selectedElement.height ?? 30;
        if (selectedElement.type !== "image") {
            const blockKey = activeBlock?.id || activeBlockIndex;
            const blockEl = document.querySelector(`[data-canvas-block="${blockKey}"]`);
            const itemEl = blockEl?.querySelector(`[data-canvas-el="${selectedElement.id}"]`);
            if (blockEl && itemEl) {
                const bRect = blockEl.getBoundingClientRect();
                const iRect = itemEl.getBoundingClientRect();
                if (bRect.height > 0) {
                    elHeightPct = (iRect.height / bRect.height) * 100;
                }
            } else {
                elHeightPct = 10;
            }
        }
        const nextY = +Math.max(0, Math.min(95, (100 - elHeightPct) / 2)).toFixed(2);
        handleUpdateElement(activeBlockIndex, selectedElement.id, { y: nextY });
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "d") return;
            const tag = document.activeElement?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            if (!selectedElementId) return;
            e.preventDefault();
            handleDuplicateElement(activeBlockIndex, selectedElementId);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeBlockIndex, selectedElementId, formData.description]);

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

    useEffect(() => {
        setBlockHeightInput(String(activeBlock?.height || 680));
    }, [activeBlockIndex, activeBlock?.height]);

    useEffect(() => {
        document.title = isEdit ? "Admin | Chỉnh Sửa Giới" : "Admin | Thêm Giới Mới";
        if (!isEdit) return;

        let isMounted = true;
        const loadKingdom = async () => {
            try {
                const res = await KINGDOM_API.getAll();
                const list = res?.data || res || [];
                const current = list.find((k) => (k._id || k.id) === id);
                if (!current || !isMounted) return;

                const normalizedDesc = Array.isArray(current.description)
                    ? current.description.map((blk, idx) => ({
                        ...blk,
                        id: blk.id || blk._id || `block_${Date.now()}_${idx}`,
                        height: blk.height || 680,
                        elements: Array.isArray(blk.elements) ? blk.elements : []
                    }))
                    : [];

                setFormData({
                    normal_name: current.normal_name || "",
                    science_name: current.science_name || "",
                    taxonomy_level: "kingdom",
                    cell_type: current.cell_type || "",
                    nutrition_mode: current.nutrition_mode || "",
                    reproduction_type: current.reproduction_type || "",
                    theme_color: current.theme_color || "#1f2852",
                    thumbnail_url: current.thumbnail_url || null,
                    background_url: current.background_url || null,
                    description: normalizedDesc
                });

                if (current.thumbnail_url) {
                    setTemplateImgUrl({
                        url: resolveMediaUrl(current.thumbnail_url),
                        name: current.thumbnail_url.split("/").pop(),
                        file: null
                    });
                }
                if (current.background_url) {
                    setTemplateBgUrl({
                        url: resolveMediaUrl(current.background_url),
                        name: current.background_url.split("/").pop(),
                        file: null
                    });
                }
            } catch (error) {
                toaster.create({
                    title: "Lỗi tải dữ liệu",
                    description: "Không thể tải thông tin giới để chỉnh sửa.",
                    type: "error"
                });
            }
        };

        loadKingdom();
        return () => {
            isMounted = false;
        };
    }, [id, isEdit]);

    const handleSubmit = async () => {
        if (isSubmitting) return;

        const missingFields = [];
        if (!formData.normal_name.trim()) missingFields.push("Tên thường gọi");
        if (!formData.science_name.trim()) missingFields.push("Tên khoa học");
        if (!formData.cell_type) missingFields.push("Loại tế bào");
        if (!formData.nutrition_mode) missingFields.push("Chế độ dinh dưỡng");
        if (!formData.reproduction_type) missingFields.push("Hình thức sinh sản");

        if (missingFields.length > 0) {
            toaster.create({
                title: "Thiếu thông tin",
                description: `Vui lòng nhập/chọn: ${missingFields.join(", ")}`,
                type: "error"
            });
            return;
        }

        setIsSubmitting(true);
        try {
            let thumbnailUrl = formData.thumbnail_url;
            let backgroundUrl = formData.background_url;

            if (templateImgUrl?.file) {
                const resThumb = await KINGDOM_API.uploadThumbnail(templateImgUrl.file);
                if (resThumb?.status === "success") {
                    thumbnailUrl = resThumb.data.filePath;
                } else {
                    throw new Error("Upload ảnh đại diện thất bại");
                }
            }

            if (templateBgUrl?.file) {
                const resBg = await KINGDOM_API.uploadBackground(templateBgUrl.file);
                if (resBg?.status === "success") {
                    backgroundUrl = resBg.data.filePath;
                } else {
                    throw new Error("Upload ảnh nền thất bại");
                }
            }

            const uploadedDescription = await Promise.all(
                formData.description.map(async (block) => {
                    const updatedElements = await Promise.all(
                        (block.elements || []).map(async (el) => {
                            if (el.type === "image" && el.file) {
                                const resImg = await KINGDOM_API.uploadBlockImage(el.file);
                                if (resImg?.status === "success") {
                                    const { file, ...restEl } = el;
                                    return {
                                        ...restEl,
                                        url: resImg.data.filePath
                                    };
                                }
                                throw new Error(`Upload ảnh "${el.fileName || ""}" thất bại`);
                            }
                            const { file, ...restEl } = el;
                            return restEl;
                        })
                    );
                    return {
                        id: block.id,
                        block_type: block.block_type || "canvas",
                        bg_color: block.bg_color || "#ffffff",
                        height: block.height || 680,
                        elements: updatedElements
                    };
                })
            );

            const payload = {
                normal_name: formData.normal_name.trim(),
                science_name: formData.science_name.trim(),
                cell_type: formData.cell_type,
                nutrition_mode: formData.nutrition_mode,
                reproduction_type: formData.reproduction_type,
                theme_color: formData.theme_color || "#1f2852",
                thumbnail_url: thumbnailUrl,
                background_url: backgroundUrl,
                description: uploadedDescription
            };

            const res = isEdit
                ? await KINGDOM_API.updateKingdom(id, payload)
                : await KINGDOM_API.createKingdom(payload);

            if (res?.status === "success") {
                toaster.create({
                    title: "Thành công",
                    description: isEdit ? "Cập nhật giới thành công." : "Tạo giới mới thành công.",
                    type: "success"
                });

                if (isEdit) {
                    setTimeout(() => {
                        navigate("/kingdoms/manage");
                    }, 1200);
                } else {
                    setFormData({
                        normal_name: "",
                        science_name: "",
                        taxonomy_level: "kingdom",
                        cell_type: "",
                        nutrition_mode: "",
                        reproduction_type: "",
                        theme_color: "#1f2852",
                        thumbnail_url: null,
                        background_url: null,
                        description: [createDefaultBlock()]
                    });
                    setTemplateImgUrl(null);
                    setTemplateBgUrl(null);
                    setActiveBlockIndex(0);
                    setSelectedElementId(null);
                }
            } else {
                toaster.create({
                    title: "Lưu thất bại",
                    description: res?.message || "Không thể lưu dữ liệu. Vui lòng kiểm tra lại.",
                    type: "error"
                });
            }
        } catch (error) {
            toaster.create({
                title: "Lỗi",
                description: error?.response?.data?.message || error?.message || "Không thể lưu dữ liệu.",
                type: "error"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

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
                            showGrid={showGrid}
                            snapEnabled={snapEnabled}
                            onSelectBlock={() => setActiveBlockIndex(index)}
                            onSelectElement={(elId) => setSelectedElementId(elId)}
                            onDeleteBlock={handleDeleteBlock}
                            onMoveBlock={handleMoveBlock}
                            onResizeBlock={(nextH, nextEls) => handleResizeBlock(index, nextH, nextEls)}
                            onUpdateElement={(elId, updates) => handleUpdateElement(index, elId, updates)}
                            onDeleteElement={(elId) => handleDeleteElement(index, elId)}
                            onDuplicateElement={(elId) => handleDuplicateElement(index, elId)}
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

                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Màu chủ đạo Hero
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
                                    border={isDark ? "2px solid white" : "2px solid black"}
                                    bg={isDark ? "#141e33" : "white"}
                                    px={2.5}
                                    h="36px"
                                    align="center"
                                    gap={2.5}
                                >
                                    <Input
                                        type="color"
                                        value={normalizeHexColor(formData.theme_color, "#1f2852")}
                                        onChange={e => handleChange("theme_color", e.target.value)}
                                        w="22px"
                                        h="22px"
                                        p={0}
                                        border="none"
                                        cursor="pointer"
                                        bg="transparent"
                                    />
                                    <Input
                                        value={formData.theme_color || ""}
                                        onChange={e => handleChange("theme_color", e.target.value)}
                                        placeholder="#1f2852"
                                        border="none"
                                        outline="none"
                                        boxShadow="none"
                                        p={0}
                                        h="100%"
                                        fontSize="xs"
                                        fontWeight="700"
                                        fontFamily="mono"
                                        _focus={{ boxShadow: "none", outline: "none" }}
                                    />
                                </Flex>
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
                                                value={normalizeHexColor(formData.description[activeBlockIndex].bg_color, "#ffffff")}
                                                onChange={e => handleUpdateBlock(activeBlockIndex, "bg_color", e.target.value)}
                                                w="22px"
                                                h="22px"
                                                p={0}
                                                border="none"
                                                cursor="pointer"
                                                bg="transparent"
                                            />
                                            <Input
                                                value={formData.description[activeBlockIndex].bg_color ?? ""}
                                                onChange={e => handleUpdateBlock(activeBlockIndex, "bg_color", e.target.value)}
                                                placeholder="#ffffff"
                                                border="none"
                                                outline="none"
                                                boxShadow="none"
                                                p={0}
                                                h="100%"
                                                fontSize="xs"
                                                fontWeight="700"
                                                fontFamily="mono"
                                                _focus={{ boxShadow: "none", outline: "none" }}
                                            />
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

                        {formData.description[activeBlockIndex] && (
                            <Box>
                                <Text
                                    fontSize="9px" fontWeight="900"
                                    textTransform="uppercase" letterSpacing="0.8px"
                                    color={isDark ? "gray.400" : "gray.500"}
                                    mb={1.5}
                                >
                                    Chiều cao Block {activeBlockIndex + 1} (px)
                                </Text>
                                <HStack spacing={1.5}>
                                    <Flex
                                        as="button"
                                        type="button"
                                        h="32px"
                                        px={2.5}
                                        align="center"
                                        justify="center"
                                        border={isDark ? "2px solid white" : "2px solid black"}
                                        bg={isDark ? "#141e33" : "white"}
                                        fontSize="10px"
                                        fontWeight="900"
                                        cursor="pointer"
                                        _hover={{ bg: "#38A169", color: "white" }}
                                        onClick={() => handleSetBlockHeight(activeBlockIndex, (activeBlock?.height || 680) - 100)}
                                    >
                                        -100
                                    </Flex>
                                    <Box
                                        flex={1}
                                        h="32px"
                                        px={2}
                                        display="flex"
                                        alignItems="center"
                                        border={isDark ? "2px solid white" : "2px solid black"}
                                        bg={isDark ? "#141e33" : "white"}
                                    >
                                        <Input
                                            type="number"
                                            min={240}
                                            max={2400}
                                            value={blockHeightInput}
                                            onChange={(e) => setBlockHeightInput(e.target.value)}
                                            onBlur={() => {
                                                if (!blockHeightInput.trim()) {
                                                    setBlockHeightInput(String(activeBlock?.height || 680));
                                                    return;
                                                }
                                                handleSetBlockHeight(activeBlockIndex, blockHeightInput);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    handleSetBlockHeight(activeBlockIndex, blockHeightInput);
                                                }
                                            }}
                                            border="none"
                                            outline="none"
                                            boxShadow="none"
                                            p={0}
                                            h="100%"
                                            fontSize="xs"
                                            fontWeight="700"
                                            fontFamily="mono"
                                            textAlign="center"
                                            _focus={{ boxShadow: "none", outline: "none" }}
                                        />
                                    </Box>
                                    <Flex
                                        as="button"
                                        type="button"
                                        h="32px"
                                        px={2.5}
                                        align="center"
                                        justify="center"
                                        border={isDark ? "2px solid white" : "2px solid black"}
                                        bg={isDark ? "#141e33" : "white"}
                                        fontSize="10px"
                                        fontWeight="900"
                                        cursor="pointer"
                                        _hover={{ bg: "#38A169", color: "white" }}
                                        onClick={() => handleSetBlockHeight(activeBlockIndex, (activeBlock?.height || 680) + 100)}
                                    >
                                        +100
                                    </Flex>
                                </HStack>
                            </Box>
                        )}

                        <Box>
                            <Text
                                fontSize="9px" fontWeight="900"
                                textTransform="uppercase" letterSpacing="0.8px"
                                color={isDark ? "gray.400" : "gray.500"}
                                mb={1.5}
                            >
                                Hỗ Trợ Căn Chỉnh
                            </Text>
                            <HStack spacing={2}>
                                {[
                                    {
                                        label: "Hít tự động",
                                        icon: LuMagnet,
                                        active: snapEnabled,
                                        onClick: () => setSnapEnabled(prev => !prev)
                                    },
                                    {
                                        label: "Hiện lưới",
                                        icon: LuGrid3X3,
                                        active: showGrid,
                                        onClick: () => setShowGrid(prev => !prev)
                                    }
                                ].map((toggleBtn) => (
                                    <Box
                                        key={toggleBtn.label}
                                        position="relative"
                                        ml="3px"
                                        flex={1}
                                        cursor="pointer"
                                        onClick={toggleBtn.onClick}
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
                                            px={1}
                                            align="center"
                                            justify="center"
                                            gap={1}
                                            border={isDark ? "2px solid white" : "2px solid black"}
                                            bg={toggleBtn.active ? "#38A169" : (isDark ? "#141e33" : "white")}
                                            color={toggleBtn.active ? "white" : (isDark ? "white" : "black")}
                                            transform={toggleBtn.active ? "translate(-3px, 3px)" : "none"}
                                            transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                            _hover={{ transform: "translate(-3px, 3px)", bg: "#38A169", color: "white" }}
                                        >
                                            <Icon as={toggleBtn.icon} boxSize={3.5} />
                                            <Text fontSize="9px" fontWeight="900" textTransform="uppercase" letterSpacing="0.4px">
                                                {toggleBtn.label}
                                            </Text>
                                        </Flex>
                                    </Box>
                                ))}
                            </HStack>
                        </Box>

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
                                    <HStack spacing={1.5}>
                                        <Flex
                                            as="button"
                                            type="button"
                                            align="center"
                                            gap={1}
                                            px={2}
                                            py={0.5}
                                            border={isDark ? "2px solid white" : "2px solid black"}
                                            bg={isDark ? "#141e33" : "white"}
                                            color={isDark ? "white" : "black"}
                                            fontSize="9px"
                                            fontWeight="900"
                                            textTransform="uppercase"
                                            cursor="pointer"
                                            title="Nhân đôi phần tử (Ctrl+D)"
                                            _hover={{ bg: "#38A169", color: "white" }}
                                            onClick={() => handleDuplicateElement(activeBlockIndex, selectedElement.id)}
                                        >
                                            <Icon as={LuCopy} boxSize={3} />
                                            <Text>Nhân đôi</Text>
                                        </Flex>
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
                                    </HStack>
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
                                                            value={normalizeHexColor(selectedElement.color, "#0f172a")}
                                                            onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { color: e.target.value })}
                                                            w="20px"
                                                            h="20px"
                                                            p={0}
                                                            border="none"
                                                            cursor="pointer"
                                                            bg="transparent"
                                                        />
                                                        <Input
                                                            value={selectedElement.color ?? ""}
                                                            onChange={(e) => handleUpdateElement(activeBlockIndex, selectedElement.id, { color: e.target.value })}
                                                            placeholder="#0f172a"
                                                            border="none"
                                                            outline="none"
                                                            boxShadow="none"
                                                            p={0}
                                                            h="100%"
                                                            fontSize="10px"
                                                            fontWeight="700"
                                                            fontFamily="mono"
                                                            _focus={{ boxShadow: "none", outline: "none" }}
                                                        />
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
                                    <HStack spacing={1.5} mt={2}>
                                        {[
                                            { label: "Giữa ngang", icon: LuAlignHorizontalJustifyCenter, axis: "x" },
                                            { label: "Giữa dọc", icon: LuAlignVerticalJustifyCenter, axis: "y" }
                                        ].map((centerBtn) => (
                                            <Flex
                                                key={centerBtn.axis}
                                                as="button"
                                                type="button"
                                                flex={1}
                                                h="30px"
                                                align="center"
                                                justify="center"
                                                gap={1}
                                                border={isDark ? "2px solid white" : "2px solid black"}
                                                bg={isDark ? "#141e33" : "white"}
                                                color={isDark ? "white" : "black"}
                                                cursor="pointer"
                                                _hover={{ bg: "#38A169", color: "white" }}
                                                onClick={() => handleCenterElement(centerBtn.axis)}
                                            >
                                                <Icon as={centerBtn.icon} boxSize={3.5} />
                                                <Text fontSize="9px" fontWeight="900" textTransform="uppercase">
                                                    {centerBtn.label}
                                                </Text>
                                            </Flex>
                                        ))}
                                    </HStack>
                                </Box>
                            </VStack>
                        </>
                    )}

                    <Separator my={4} borderColor={isDark ? "whiteAlpha.200" : "gray.200"} />

                    <Box
                        position="relative"
                        ml="3px"
                        w="calc(100% - 3px)"
                        mb={4}
                        opacity={isSubmitting ? 0.65 : 1}
                        cursor={isSubmitting ? "wait" : "pointer"}
                        onClick={handleSubmit}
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
                            h="40px"
                            align="center"
                            justify="center"
                            gap={2}
                            border={isDark ? "2px solid white" : "2px solid black"}
                            bg="#38A169"
                            color="white"
                            transition="transform 0.15s ease-in-out"
                            _hover={isSubmitting ? undefined : { transform: "translate(-3px, 3px)" }}
                        >
                            <Icon as={LuSave} boxSize={4} />
                            <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.8px">
                                {isSubmitting ? "Đang lưu..." : (isEdit ? "Cập Nhật Giới" : "Lưu Giới Mới")}
                            </Text>
                        </Flex>
                    </Box>
                </Box>
            </Box>
        </Flex>
    );
}