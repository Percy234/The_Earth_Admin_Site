import { useState, useRef, useEffect } from "react";
import { Box, Flex, Icon, Image, Text, Textarea } from "@chakra-ui/react";
import { LuTrash2, LuArrowUp, LuArrowDown, LuCopy } from "react-icons/lu";
import APP_CONFIG from "../../config/app.config";

const SNAP_THRESHOLD = 1.1;
const WIDTH_SNAP_THRESHOLD = 0.9;

const isDarkColor = (hex) => {
    if (!hex || typeof hex !== "string") return false;
    let clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
        clean = `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
};

const getImageSrc = (url) => {
    if (!url) return "";
    if (url.startsWith("http") || url.startsWith("blob:")) return url;
    return `${APP_CONFIG.BASE_API}/${url}`;
};

const findBestSnap = (rawPos, offsets, targets, threshold) => {
    let bestDiff = threshold;
    let snappedPos = rawPos;
    let guidePos = null;

    offsets.forEach((offset) => {
        const edge = rawPos + offset;
        targets.forEach((target) => {
            const diff = Math.abs(edge - target);
            if (diff < bestDiff) {
                bestDiff = diff;
                snappedPos = +(target - offset).toFixed(2);
                guidePos = target;
            }
        });
    });

    return { snappedPos, guidePos };
};

export default function CanvasBlock({
    block,
    index,
    totalBlocks,
    isActive,
    selectedElementId,
    showGrid,
    snapEnabled,
    onSelectBlock,
    onSelectElement,
    onDeleteBlock,
    onMoveBlock,
    onResizeBlock,
    onUpdateElement,
    onDeleteElement,
    onDuplicateElement
}) {
    const containerRef = useRef(null);
    const [editingId, setEditingId] = useState(null);
    const [isInteracting, setIsInteracting] = useState(false);
    const [isResizingBlock, setIsResizingBlock] = useState(false);
    const [guides, setGuides] = useState({ v: [], h: [] });

    const blockHeight = block.height || 680;

    useEffect(() => {
        if (editingId && selectedElementId !== editingId) {
            setEditingId(null);
        }
    }, [selectedElementId, editingId]);

    const getElementHeightPercent = (elId, el, rectHeight) => {
        if (el.type === "image") return el.height ?? 30;
        const node = containerRef.current?.querySelector(`[data-canvas-el="${elId}"]`);
        if (node && rectHeight > 0) {
            return (node.getBoundingClientRect().height / rectHeight) * 100;
        }
        return 8;
    };

    const buildSnapTargets = (excludeId, rectHeight) => {
        const xSet = new Set([4, 50, 96]);
        const ySet = new Set([50]);

        const otherWidths = [];
        (block.elements || []).forEach((other) => {
            if (other.id === excludeId) return;
            const ox = other.x ?? 0;
            const ow = other.width ?? 30;
            const oy = other.y ?? 0;
            const oh = getElementHeightPercent(other.id, other, rectHeight);

            xSet.add(+ox.toFixed(2));
            xSet.add(+(ox + ow / 2).toFixed(2));
            xSet.add(+(ox + ow).toFixed(2));

            ySet.add(+oy.toFixed(2));
            ySet.add(+(oy + oh / 2).toFixed(2));
            ySet.add(+(oy + oh).toFixed(2));

            otherWidths.push(ow);
        });

        return {
            xTargets: Array.from(xSet),
            yTargets: Array.from(ySet),
            otherWidths
        };
    };

    const handleMouseDownDrag = (e, el) => {
        if (editingId === el.id || e.button !== 0) return;
        e.stopPropagation();
        onSelectBlock();
        onSelectElement(el.id);

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const origX = el.x ?? 0;
        const origY = el.y ?? 0;
        const elW = el.width || 10;
        const elH = getElementHeightPercent(el.id, el, rect.height);
        const maxX = Math.max(0, 100 - elW);
        const maxY = el.type === "image" ? Math.max(0, 100 - elH) : 95;
        const targets = buildSnapTargets(el.id, rect.height);
        let hasMoved = false;

        setIsInteracting(true);

        const handleMouseMove = (moveEvent) => {
            const deltaPxX = moveEvent.clientX - startX;
            const deltaPxY = moveEvent.clientY - startY;
            if (!hasMoved && Math.abs(deltaPxX) <= 1 && Math.abs(deltaPxY) <= 1) return;
            hasMoved = true;

            const dx = (deltaPxX / rect.width) * 100;
            const dy = (deltaPxY / rect.height) * 100;
            const rawX = Math.max(0, Math.min(maxX, origX + dx));
            const rawY = Math.max(0, Math.min(maxY, origY + dy));

            if (snapEnabled && !moveEvent.altKey) {
                const snapX = findBestSnap(rawX, [0, elW / 2, elW], targets.xTargets, SNAP_THRESHOLD);
                const snapY = findBestSnap(rawY, [0, elH / 2, elH], targets.yTargets, SNAP_THRESHOLD);
                let finalX = snapX.snappedPos;
                let finalY = snapY.snappedPos;

                if (showGrid && snapX.guidePos === null && rect.width > 0) {
                    const stepX = (20 / rect.width) * 100;
                    finalX = Math.round(rawX / stepX) * stepX;
                }
                if (showGrid && snapY.guidePos === null && rect.height > 0) {
                    const stepY = (20 / rect.height) * 100;
                    finalY = Math.round(rawY / stepY) * stepY;
                }

                const nextX = Math.max(0, Math.min(maxX, +finalX.toFixed(2)));
                const nextY = Math.max(0, Math.min(maxY, +finalY.toFixed(2)));
                setGuides({
                    v: snapX.guidePos !== null ? [snapX.guidePos] : [],
                    h: snapY.guidePos !== null ? [snapY.guidePos] : []
                });
                onUpdateElement(el.id, { x: nextX, y: nextY });
            } else {
                const nextX = Math.max(0, Math.min(maxX, +rawX.toFixed(2)));
                const nextY = Math.max(0, Math.min(maxY, +rawY.toFixed(2)));
                setGuides({ v: [], h: [] });
                onUpdateElement(el.id, { x: nextX, y: nextY });
            }
        };

        const handleMouseUp = () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
            setIsInteracting(false);
            setGuides({ v: [], h: [] });
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
    };

    const handleMouseDownResize = (e, el, dir) => {
        e.stopPropagation();
        e.preventDefault();

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const origX = el.x ?? 0;
        const origY = el.y ?? 0;
        const origW = el.width ?? 20;
        const origH = el.height ?? 20;
        const targets = buildSnapTargets(el.id, rect.height);

        setIsInteracting(true);

        const handleMouseMove = (moveEvent) => {
            const dx = ((moveEvent.clientX - startX) / rect.width) * 100;
            const dy = ((moveEvent.clientY - startY) / rect.height) * 100;

            let nextX = origX;
            let nextY = origY;
            let nextW = origW;
            let nextH = origH;
            const vGuides = [];
            const hGuides = [];
            const shouldSnap = snapEnabled && !moveEvent.altKey;

            if (dir.includes("e")) {
                nextW = Math.max(8, Math.min(100 - origX, origW + dx));
                if (shouldSnap) {
                    const edgeSnap = findBestSnap(origX + nextW, [0], targets.xTargets, SNAP_THRESHOLD);
                    if (edgeSnap.guidePos !== null && edgeSnap.snappedPos - origX >= 8) {
                        nextW = Math.min(100 - origX, edgeSnap.snappedPos - origX);
                        vGuides.push(edgeSnap.guidePos);
                    } else {
                        let bestW = nextW;
                        let bestDiff = WIDTH_SNAP_THRESHOLD;
                        targets.otherWidths.forEach((ow) => {
                            const diff = Math.abs(nextW - ow);
                            if (diff < bestDiff && ow <= 100 - origX) {
                                bestDiff = diff;
                                bestW = ow;
                            }
                        });
                        nextW = bestW;
                    }
                }
            }
            if (dir.includes("w")) {
                const maxShift = origW - 8;
                const shift = Math.max(-origX, Math.min(maxShift, dx));
                nextX = origX + shift;
                nextW = origW - shift;
                if (shouldSnap) {
                    const edgeSnap = findBestSnap(nextX, [0], targets.xTargets, SNAP_THRESHOLD);
                    if (edgeSnap.guidePos !== null) {
                        const candidateW = origX + origW - edgeSnap.snappedPos;
                        if (candidateW >= 8 && edgeSnap.snappedPos >= 0) {
                            nextX = edgeSnap.snappedPos;
                            nextW = candidateW;
                            vGuides.push(edgeSnap.guidePos);
                        }
                    }
                }
            }

            if (el.type === "image") {
                if (dir.includes("s")) {
                    nextH = Math.max(8, Math.min(100 - origY, origH + dy));
                    if (shouldSnap) {
                        const edgeSnap = findBestSnap(origY + nextH, [0], targets.yTargets, SNAP_THRESHOLD);
                        if (edgeSnap.guidePos !== null && edgeSnap.snappedPos - origY >= 8) {
                            nextH = Math.min(100 - origY, edgeSnap.snappedPos - origY);
                            hGuides.push(edgeSnap.guidePos);
                        }
                    }
                }
                if (dir.includes("n")) {
                    const maxShift = origH - 8;
                    const shift = Math.max(-origY, Math.min(maxShift, dy));
                    nextY = origY + shift;
                    nextH = origH - shift;
                    if (shouldSnap) {
                        const edgeSnap = findBestSnap(nextY, [0], targets.yTargets, SNAP_THRESHOLD);
                        if (edgeSnap.guidePos !== null) {
                            const candidateH = origY + origH - edgeSnap.snappedPos;
                            if (candidateH >= 8 && edgeSnap.snappedPos >= 0) {
                                nextY = edgeSnap.snappedPos;
                                nextH = candidateH;
                                hGuides.push(edgeSnap.guidePos);
                            }
                        }
                    }
                }
                setGuides({ v: vGuides, h: hGuides });
                onUpdateElement(el.id, {
                    x: +nextX.toFixed(2),
                    y: +nextY.toFixed(2),
                    width: +nextW.toFixed(2),
                    height: +nextH.toFixed(2)
                });
            } else {
                setGuides({ v: vGuides, h: hGuides });
                onUpdateElement(el.id, {
                    x: +nextX.toFixed(2),
                    width: +nextW.toFixed(2)
                });
            }
        };

        const handleMouseUp = () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
            setIsInteracting(false);
            setGuides({ v: [], h: [] });
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
    };

    const getHandles = (type) => {
        if (type === "image") {
            return [
                { dir: "nw", top: "-5px", left: "-5px", cursor: "nwse-resize" },
                { dir: "ne", top: "-5px", right: "-5px", cursor: "nesw-resize" },
                { dir: "sw", bottom: "-5px", left: "-5px", cursor: "nesw-resize" },
                { dir: "se", bottom: "-5px", right: "-5px", cursor: "nwse-resize" }
            ];
        }
        return [
            { dir: "w", top: "50%", left: "-5px", transform: "translateY(-50%)", cursor: "ew-resize" },
            { dir: "e", top: "50%", right: "-5px", transform: "translateY(-50%)", cursor: "ew-resize" },
            { dir: "sw", bottom: "-5px", left: "-5px", cursor: "ew-resize" },
            { dir: "se", bottom: "-5px", right: "-5px", cursor: "ew-resize" }
        ];
    };

    const handleMouseDownBlockHeight = (e) => {
        e.stopPropagation();
        e.preventDefault();
        onSelectBlock();

        const startY = e.clientY;
        const origHeight = block.height || containerRef.current?.getBoundingClientRect().height || 680;
        const origElements = block.elements || [];

        setIsInteracting(true);
        setIsResizingBlock(true);

        const handleMouseMove = (moveEvent) => {
            const nextHeight = Math.max(240, Math.min(2400, Math.round(origHeight + (moveEvent.clientY - startY))));
            const ratio = origHeight / nextHeight;
            const nextElements = origElements.map((el) => {
                if (el.type === "image") {
                    const nextH = Math.max(4, Math.min(100, +((el.height ?? 30) * ratio).toFixed(2)));
                    const nextY = Math.max(0, Math.min(100 - nextH, +((el.y ?? 0) * ratio).toFixed(2)));
                    return { ...el, y: nextY, height: nextH };
                }
                const nextY = Math.max(0, Math.min(95, +((el.y ?? 0) * ratio).toFixed(2)));
                return { ...el, y: nextY };
            });
            onResizeBlock(nextHeight, nextElements);
        };

        const handleMouseUp = () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
            setIsInteracting(false);
            setIsResizingBlock(false);
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
    };

    const darkBg = isDarkColor(block.bg_color);
    const minorLine = darkBg ? "rgba(255, 255, 255, 0.06)" : "rgba(15, 23, 42, 0.06)";
    const majorLine = darkBg ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 23, 42, 0.14)";

    return (
        <Box
            ref={containerRef}
            data-canvas-block={block.id || index}
            w="100%"
            h={`${blockHeight}px`}
            bg={block.bg_color || "#ffffff"}
            position="relative"
            overflow="hidden"
            userSelect={isInteracting ? "none" : "auto"}
            onClick={() => {
                onSelectBlock();
                onSelectElement(null);
            }}
            outline={isActive ? "2px solid #38A169" : "1px solid rgba(0, 0, 0, 0.08)"}
            outlineOffset="-2px"
            transition="outline 0.15s ease"
        >
            {showGrid && (
                <Box
                    position="absolute"
                    inset={0}
                    pointerEvents="none"
                    zIndex={1}
                    style={{
                        backgroundImage: `linear-gradient(to right, ${minorLine} 1px, transparent 1px), linear-gradient(to bottom, ${minorLine} 1px, transparent 1px), linear-gradient(to right, ${majorLine} 1px, transparent 1px), linear-gradient(to bottom, ${majorLine} 1px, transparent 1px)`,
                        backgroundSize: "20px 20px, 20px 20px, 100px 100px, 100px 100px"
                    }}
                />
            )}

            {guides.v.map((vx, idx) => (
                <Box
                    key={`v-${idx}`}
                    position="absolute"
                    top={0}
                    bottom={0}
                    left={`${vx}%`}
                    w="1px"
                    bg="#EC4899"
                    zIndex={20}
                    pointerEvents="none"
                />
            ))}
            {guides.h.map((hy, idx) => (
                <Box
                    key={`h-${idx}`}
                    position="absolute"
                    left={0}
                    right={0}
                    top={`${hy}%`}
                    h="1px"
                    bg="#EC4899"
                    zIndex={20}
                    pointerEvents="none"
                />
            ))}
            <Flex
                position="absolute"
                top={3}
                left={3}
                right={3}
                zIndex={10}
                align="center"
                justify="space-between"
                pointerEvents="none"
            >
                <Box
                    px={2}
                    py={0.5}
                    bg={isActive ? "#38A169" : "black"}
                    color="white"
                    fontSize="10px"
                    fontWeight="900"
                    textTransform="uppercase"
                    letterSpacing="0.5px"
                    pointerEvents="auto"
                >
                    Block {index + 1}
                </Box>
                <Flex align="center" gap={1.5} pointerEvents="auto">
                    <Flex
                        as="button"
                        type="button"
                        align="center"
                        justify="center"
                        w="24px"
                        h="24px"
                        bg="white"
                        color="black"
                        border="2px solid black"
                        opacity={index === 0 ? 0.4 : 1}
                        cursor={index === 0 ? "not-allowed" : "pointer"}
                        _hover={index === 0 ? undefined : { bg: "#38A169", color: "white" }}
                        title="Đẩy Block lên"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (index > 0) onMoveBlock(index, -1);
                        }}
                    >
                        <Icon as={LuArrowUp} boxSize={3} />
                    </Flex>
                    <Flex
                        as="button"
                        type="button"
                        align="center"
                        justify="center"
                        w="24px"
                        h="24px"
                        bg="white"
                        color="black"
                        border="2px solid black"
                        opacity={index >= totalBlocks - 1 ? 0.4 : 1}
                        cursor={index >= totalBlocks - 1 ? "not-allowed" : "pointer"}
                        _hover={index >= totalBlocks - 1 ? undefined : { bg: "#38A169", color: "white" }}
                        title="Đẩy Block xuống"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (index < totalBlocks - 1) onMoveBlock(index, 1);
                        }}
                    >
                        <Icon as={LuArrowDown} boxSize={3} />
                    </Flex>
                    <Flex
                        as="button"
                        type="button"
                        align="center"
                        gap={1}
                        px={2}
                        h="24px"
                        bg="white"
                        color="#E53E3E"
                        border="2px solid black"
                        fontSize="10px"
                        fontWeight="900"
                        textTransform="uppercase"
                        letterSpacing="0.5px"
                        cursor="pointer"
                        _hover={{ bg: "#E53E3E", color: "white" }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBlock(index);
                        }}
                    >
                        <Icon as={LuTrash2} boxSize={3} />
                        <Text>Xóa</Text>
                    </Flex>
                </Flex>
            </Flex>

            {(block.elements || []).map((el) => {
                const isSelected = isActive && selectedElementId === el.id;
                const isEditing = editingId === el.id;
                const isTextType = el.type === "heading" || el.type === "text";

                return (
                    <Box
                        key={el.id}
                        data-canvas-el={el.id}
                        position="absolute"
                        left={`${el.x ?? 10}%`}
                        top={`${el.y ?? 10}%`}
                        width={`${el.width ?? 30}%`}
                        height={el.type === "image" ? `${el.height ?? 30}%` : "auto"}
                        zIndex={isSelected ? 8 : 5}
                        cursor={isEditing ? "text" : "move"}
                        outline={isSelected ? "2px solid #38A169" : "none"}
                        _hover={!isSelected ? { outline: "1px dashed rgba(56, 161, 105, 0.6)" } : undefined}
                        onMouseDown={(e) => handleMouseDownDrag(e, el)}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelectBlock();
                            onSelectElement(el.id);
                        }}
                        onDoubleClick={(e) => {
                            if (isTextType) {
                                e.stopPropagation();
                                setEditingId(el.id);
                            }
                        }}
                    >
                        {isTextType ? (
                            isEditing ? (
                                <Textarea
                                    value={el.content || ""}
                                    onChange={(e) => onUpdateElement(el.id, { content: e.target.value })}
                                    onBlur={() => setEditingId(null)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Escape") {
                                            setEditingId(null);
                                        }
                                    }}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    autoFocus
                                    w="100%"
                                    minH="1.5em"
                                    p={1}
                                    border="none"
                                    outline="none"
                                    boxShadow="none"
                                    bg="transparent"
                                    resize="none"
                                    fontSize={`${el.fontSize || (el.type === "heading" ? 36 : 16)}px`}
                                    color={el.color || "#0f172a"}
                                    fontWeight={el.fontWeight || (el.type === "heading" ? "800" : "400")}
                                    fontStyle={el.fontStyle || "normal"}
                                    textAlign={el.textAlign || "left"}
                                    lineHeight={el.type === "heading" ? "1.2" : "1.6"}
                                    _focus={{ boxShadow: "none", outline: "none" }}
                                />
                            ) : (
                                <Text
                                    p={1}
                                    whiteSpace="pre-wrap"
                                    wordBreak="break-word"
                                    fontSize={`${el.fontSize || (el.type === "heading" ? 36 : 16)}px`}
                                    color={el.color || "#0f172a"}
                                    fontWeight={el.fontWeight || (el.type === "heading" ? "800" : "400")}
                                    fontStyle={el.fontStyle || "normal"}
                                    textAlign={el.textAlign || "left"}
                                    lineHeight={el.type === "heading" ? "1.2" : "1.6"}
                                >
                                    {el.content || (el.type === "heading" ? "Tiêu đề mới" : "Văn bản mới")}
                                </Text>
                            )
                        ) : (
                            <Image
                                src={getImageSrc(el.url)}
                                alt={el.fileName || ""}
                                w="100%"
                                h="100%"
                                objectFit={el.objectFit || "cover"}
                                borderRadius={`${el.borderRadius || 0}px`}
                                pointerEvents="none"
                                draggable={false}
                            />
                        )}

                        {isSelected && !isEditing && (
                            <>
                                <Flex
                                    as="button"
                                    type="button"
                                    position="absolute"
                                    top="-12px"
                                    right="14px"
                                    w="22px"
                                    h="22px"
                                    bg="white"
                                    color="black"
                                    border="2px solid black"
                                    align="center"
                                    justify="center"
                                    cursor="pointer"
                                    zIndex={12}
                                    title="Nhân đôi phần tử (Ctrl+D)"
                                    _hover={{ bg: "#38A169", color: "white" }}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDuplicateElement(el.id);
                                    }}
                                >
                                    <Icon as={LuCopy} boxSize={3} />
                                </Flex>
                                <Flex
                                    as="button"
                                    type="button"
                                    position="absolute"
                                    top="-12px"
                                    right="-12px"
                                    w="22px"
                                    h="22px"
                                    bg="#E53E3E"
                                    color="white"
                                    border="2px solid black"
                                    align="center"
                                    justify="center"
                                    cursor="pointer"
                                    zIndex={12}
                                    title="Xóa phần tử"
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteElement(el.id);
                                    }}
                                >
                                    <Icon as={LuTrash2} boxSize={3} />
                                </Flex>

                                {getHandles(el.type).map((handle) => (
                                    <Box
                                        key={handle.dir}
                                        position="absolute"
                                        top={handle.top}
                                        bottom={handle.bottom}
                                        left={handle.left}
                                        right={handle.right}
                                        transform={handle.transform}
                                        w="10px"
                                        h="10px"
                                        bg="white"
                                        border="2px solid #38A169"
                                        cursor={handle.cursor}
                                        zIndex={11}
                                        onMouseDown={(e) => handleMouseDownResize(e, el, handle.dir)}
                                    />
                                ))}
                            </>
                        )}
                    </Box>
                );
            })}

            <Flex
                position="absolute"
                bottom={0}
                left={0}
                right={0}
                h="14px"
                cursor="ns-resize"
                zIndex={15}
                align="center"
                justify="center"
                title="Kéo để thay đổi chiều cao Block"
                onMouseDown={handleMouseDownBlockHeight}
                onClick={(e) => e.stopPropagation()}
                _hover={{ bg: "rgba(56, 161, 105, 0.14)" }}
            >
                <Box
                    w="56px"
                    h="4px"
                    bg={isActive || isResizingBlock ? "#38A169" : "rgba(0, 0, 0, 0.25)"}
                    transition="background-color 0.15s ease"
                />
                {isResizingBlock && (
                    <Box
                        position="absolute"
                        bottom="16px"
                        right="12px"
                        px={2}
                        py={0.5}
                        bg="#38A169"
                        color="white"
                        fontSize="10px"
                        fontWeight="900"
                        fontFamily="mono"
                    >
                        {blockHeight}px
                    </Box>
                )}
            </Flex>
        </Box>
    );
}
