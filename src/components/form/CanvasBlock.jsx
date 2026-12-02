import { useState, useRef, useEffect } from "react";
import { Box, Flex, Icon, Image, Text, Textarea } from "@chakra-ui/react";
import { LuTrash2, LuArrowUp, LuArrowDown } from "react-icons/lu";

export default function CanvasBlock({
    block,
    index,
    totalBlocks,
    isActive,
    selectedElementId,
    onSelectBlock,
    onSelectElement,
    onDeleteBlock,
    onMoveBlock,
    onUpdateElement,
    onDeleteElement
}) {
    const containerRef = useRef(null);
    const [editingId, setEditingId] = useState(null);
    const [isInteracting, setIsInteracting] = useState(false);

    useEffect(() => {
        if (editingId && selectedElementId !== editingId) {
            setEditingId(null);
        }
    }, [selectedElementId, editingId]);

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
        const maxX = Math.max(0, 100 - (el.width || 10));
        const maxY = el.type === "image" ? Math.max(0, 100 - (el.height || 10)) : 95;
        let hasMoved = false;

        setIsInteracting(true);

        const handleMouseMove = (moveEvent) => {
            const deltaPxX = moveEvent.clientX - startX;
            const deltaPxY = moveEvent.clientY - startY;
            if (!hasMoved && Math.abs(deltaPxX) <= 1 && Math.abs(deltaPxY) <= 1) return;
            hasMoved = true;

            const dx = (deltaPxX / rect.width) * 100;
            const dy = (deltaPxY / rect.height) * 100;
            const nextX = Math.max(0, Math.min(maxX, +(origX + dx).toFixed(2)));
            const nextY = Math.max(0, Math.min(maxY, +(origY + dy).toFixed(2)));
            onUpdateElement(el.id, { x: nextX, y: nextY });
        };

        const handleMouseUp = () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
            setIsInteracting(false);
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

        setIsInteracting(true);

        const handleMouseMove = (moveEvent) => {
            const dx = ((moveEvent.clientX - startX) / rect.width) * 100;
            const dy = ((moveEvent.clientY - startY) / rect.height) * 100;

            let nextX = origX;
            let nextY = origY;
            let nextW = origW;
            let nextH = origH;

            if (dir.includes("e")) {
                nextW = Math.max(8, Math.min(100 - origX, origW + dx));
            }
            if (dir.includes("w")) {
                const maxShift = origW - 8;
                const shift = Math.max(-origX, Math.min(maxShift, dx));
                nextX = origX + shift;
                nextW = origW - shift;
            }

            if (el.type === "image") {
                if (dir.includes("s")) {
                    nextH = Math.max(8, Math.min(100 - origY, origH + dy));
                }
                if (dir.includes("n")) {
                    const maxShift = origH - 8;
                    const shift = Math.max(-origY, Math.min(maxShift, dy));
                    nextY = origY + shift;
                    nextH = origH - shift;
                }
                onUpdateElement(el.id, {
                    x: +nextX.toFixed(2),
                    y: +nextY.toFixed(2),
                    width: +nextW.toFixed(2),
                    height: +nextH.toFixed(2)
                });
            } else {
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

    return (
        <Box
            ref={containerRef}
            w="100%"
            minH="calc(100vh - 60px)"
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
                                src={el.url}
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
        </Box>
    );
}
