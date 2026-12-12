import { useState, useEffect, useMemo, useRef } from "react";
import {
    Box,
    Text,
    Image,
    VStack,
    HStack,
    Flex,
    Input,
    Icon,
    IconButton,
    Spinner,
    useDisclosure,
} from '@chakra-ui/react';

import { LuMenu, LuChevronDown, LuChevronRight } from "react-icons/lu";
import { HiOutlineSearch } from "react-icons/hi";
import { NavLink, useLocation } from 'react-router-dom';
import { useTheme } from 'next-themes';
import KINGDOM_API from '../../services/kingdom.api';
import PHYLUM_API from '../../services/phylum.api';
import CLASS_API from '../../services/class.api';
import ORDER_API from '../../services/order.api';
import FAMILY_API from '../../services/family.api';
import GENUS_API from '../../services/genus.api';
import SPECIES_API from '../../services/species.api';
import APP_CONFIG from '../../config/app.config';

const TAXONOMY_SEARCH_SOURCES = [
    { levelKey: 'species', levelLabel: 'Loài', api: SPECIES_API },
    { levelKey: 'genus', levelLabel: 'Chi', api: GENUS_API },
    { levelKey: 'family', levelLabel: 'Họ', api: FAMILY_API },
    { levelKey: 'order', levelLabel: 'Bộ', api: ORDER_API },
    { levelKey: 'class', levelLabel: 'Lớp', api: CLASS_API },
    { levelKey: 'phylum', levelLabel: 'Ngành', api: PHYLUM_API },
    { levelKey: 'kingdom', levelLabel: 'Giới', api: KINGDOM_API },
];

const resolveImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
        return url;
    }
    return `${APP_CONFIG.BASE_API}/${url}`;
};

const GREEN_500 = "#38A169";

function NeoBrutalistNavItem({ link, isDark, onNavigate, searchTerm }) {
    const location = useLocation();
    const isSubActive = link.subLinks?.some(sub =>
        location.pathname.toLowerCase() === sub.path.toLowerCase()
    );
    const [isExpanded, setIsExpanded] = useState(!!isSubActive);

    useEffect(() => {
        if (isSubActive || (searchTerm && link.subLinks?.some(sub => sub.name.toLowerCase().includes(searchTerm.toLowerCase())))) {
            setIsExpanded(true);
        }
    }, [location.pathname, isSubActive, searchTerm]);

    // Single link (Tổng quan, Danh sách): No arrow chevron, turns green on hover & active
    if (!link.subLinks) {
        return (
            <NavLink
                to={link.path}
                end={true}
                onClick={onNavigate}
                style={{ textDecoration: 'none', display: 'block' }}
            >
                {({ isActive }) => (
                    <Box position="relative" mb={3} ml="4px" w="calc(100% - 6px)">
                        {/* Offset backing shadow */}
                        <Box
                            position="absolute"
                            top="4px"
                            left="-4px"
                            w="100%"
                            h="100%"
                            bg={isDark ? "white" : "black"}
                            zIndex={1}
                        />

                        {/* Floating button */}
                        <Box
                            position="relative"
                            zIndex={2}
                            h="40px"
                            bg={isActive ? GREEN_500 : (isDark ? "#141e33" : "white")}
                            color={isActive ? "white" : (isDark ? "white" : "black")}
                            border={isDark ? "2px solid white" : "3px solid black"}
                            borderRadius="0"
                            px={3}
                            display="flex"
                            alignItems="center"
                            transform={isActive ? "translate(-4px, 4px)" : "none"}
                            transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                            _hover={{
                                transform: "translate(-4px, 4px)",
                                bg: GREEN_500,
                                color: "white"
                            }}
                        >
                            <Text
                                fontWeight="800"
                                fontSize="xs"
                                textTransform="uppercase"
                                letterSpacing="0.5px"
                                lineHeight="1"
                            >
                                {link.name}
                            </Text>
                        </Box>
                    </Box>
                )}
            </NavLink>
        );
    }

    const filteredSubLinks = link.subLinks.filter(sub =>
        !searchTerm || sub.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (searchTerm && filteredSubLinks.length === 0 && !link.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return null;
    }

    return (
        <Box mb={3}>
            {/* Expandable parent button: Has chevron arrow */}
            <Box position="relative" ml="4px" w="calc(100% - 6px)">
                {/* Offset backing shadow */}
                <Box
                    position="absolute"
                    top="4px"
                    left="-4px"
                    w="100%"
                    h="100%"
                    bg={isDark ? "white" : "black"}
                    zIndex={1}
                />

                {/* Floating expandable button */}
                <Box
                    position="relative"
                    zIndex={2}
                    h="40px"
                    bg={isSubActive || isExpanded ? (isSubActive ? GREEN_500 : (isDark ? "#1e293b" : "gray.100")) : (isDark ? "#141e33" : "white")}
                    color={isSubActive ? "white" : (isDark ? "white" : "black")}
                    border={isDark ? "2px solid white" : "3px solid black"}
                    borderRadius="0"
                    px={3}
                    cursor="pointer"
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    onClick={() => setIsExpanded(prev => !prev)}
                    transform={isSubActive || isExpanded ? "translate(-4px, 4px)" : "none"}
                    transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                    _hover={{
                        transform: "translate(-4px, 4px)",
                        bg: GREEN_500,
                        color: "white"
                    }}
                >
                    <Text
                        fontWeight="800"
                        fontSize="xs"
                        textTransform="uppercase"
                        letterSpacing="0.5px"
                        lineHeight="1"
                    >
                        {link.name}
                    </Text>
                    <Icon
                        as={isExpanded ? LuChevronDown : LuChevronRight}
                        boxSize={4}
                        strokeWidth={2.5}
                    />
                </Box>
            </Box>

            {/* Sublinks: Fixed height 34px, 2px borders, perfectly covers shadow on hover */}
            {isExpanded && (
                <VStack
                    spacing={2}
                    align="stretch"
                    mt={3}
                    ml="8px"
                    pl={2}
                    borderLeft={isDark ? "2px solid white" : "3px solid black"}
                >
                    {filteredSubLinks.map((sub) => {
                        return (
                            <NavLink
                                key={sub.path}
                                to={sub.path}
                                end={true}
                                onClick={onNavigate}
                                style={{ textDecoration: 'none', display: 'block' }}
                            >
                                {({ isActive }) => (
                                    <Box position="relative" ml="3px" w="calc(100% - 5px)">
                                        <Box
                                            position="absolute"
                                            top="3px"
                                            left="-3px"
                                            w="100%"
                                            h="34px"
                                            bg={isDark ? "white" : "black"}
                                            zIndex={1}
                                        />
                                        <Box
                                            position="relative"
                                            zIndex={2}
                                            h="34px"
                                            display="flex"
                                            alignItems="center"
                                            bg={isActive ? GREEN_500 : (isDark ? "#141e33" : "white")}
                                            color={isActive ? "white" : (isDark ? "white" : "black")}
                                            border={isDark ? "2px solid white" : "2px solid black"}
                                            borderRadius="0"
                                            px={2.5}
                                            transform={isActive ? "translate(-3px, 3px)" : "none"}
                                            transition="transform 0.15s ease-in-out, background-color 0.15s ease-in-out, color 0.15s ease-in-out"
                                            _hover={{
                                                transform: "translate(-3px, 3px)",
                                                bg: GREEN_500,
                                                color: "white"
                                            }}
                                        >
                                            <Text
                                                fontWeight="700"
                                                fontSize="11px"
                                                textTransform="uppercase"
                                                letterSpacing="0.4px"
                                                lineHeight="1"
                                                isTruncated
                                            >
                                                {sub.name}
                                            </Text>
                                        </Box>
                                    </Box>
                                )}
                            </NavLink>
                        );
                    })}
                </VStack>
            )}
        </Box>
    );
}

function SidebarContent({ links, isDark, onNavigate, searchValue = '', onSearchChange }) {
    const location = useLocation();
    const [inputValue, setInputValue] = useState(searchValue);
    const [allItems, setAllItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpenSuggestions, setIsOpenSuggestions] = useState(false);
    const hasLoadedRef = useRef(false);
    const searchContainerRef = useRef(null);

    useEffect(() => {
        setInputValue(searchValue);
    }, [searchValue]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setIsOpenSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchAllTaxonomy = async () => {
        if (hasLoadedRef.current || isLoading) return;
        setIsLoading(true);
        try {
            const results = await Promise.allSettled(
                TAXONOMY_SEARCH_SOURCES.map((src) => src.api.getAll())
            );
            const merged = [];
            results.forEach((result, idx) => {
                if (result.status !== 'fulfilled') return;
                const payload = result.value?.data || result.value;
                if (!Array.isArray(payload)) return;
                const { levelKey, levelLabel } = TAXONOMY_SEARCH_SOURCES[idx];
                payload.forEach((item) => {
                    merged.push({
                        ...item,
                        levelKey,
                        levelLabel,
                    });
                });
            });
            setAllItems(merged);
            hasLoadedRef.current = true;
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputValue(value);
        setIsOpenSuggestions(true);
        fetchAllTaxonomy();
        if (location.pathname === '/kingdoms/manage' && onSearchChange) {
            onSearchChange(value);
        }
    };

    const handleInputFocus = () => {
        setIsOpenSuggestions(true);
        fetchAllTaxonomy();
    };

    const handleSuggestionClick = (item) => {
        setInputValue(item.normal_name || '');
        setIsOpenSuggestions(false);
        if (onSearchChange) {
            onSearchChange(item.normal_name || '', item.levelKey);
        }
        onNavigate?.();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            setIsOpenSuggestions(false);
            if (onSearchChange) {
                onSearchChange(inputValue);
            }
            onNavigate?.();
        }
    };

    const filteredResults = useMemo(() => {
        const query = inputValue.toLowerCase().trim();
        if (!query) return [];
        return allItems
            .filter((item) => {
                const normalName = (item.normal_name || '').toLowerCase();
                const scienceName = (item.science_name || '').toLowerCase();
                return normalName.includes(query) || scienceName.includes(query);
            })
            .slice(0, 12);
    }, [allItems, inputValue]);

    return (
        <Box
            w={{ base: '100%', md: '240px' }}
            h="calc(100vh - 60px)"
            bg={isDark ? '#141e33' : '#ffffff'}
            color={isDark ? '#f8fafc' : '#0f172a'}
            borderRight={isDark ? "2px solid rgba(255, 255, 255, 0.15)" : "3px solid black"}
            display="flex"
            flexDirection="column"
            overflowX="hidden"
        >
            <Box flex="1" px={3.5} py={4}>
                <Text
                    mb={3}
                    fontSize="xs"
                    fontWeight="900"
                    letterSpacing="1px"
                    textTransform="uppercase"
                    color={isDark ? "white" : "black"}
                >
                    Điều hướng
                </Text>

                <Box ref={searchContainerRef} position="relative" mb={3} ml="4px" w="calc(100% - 6px)">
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
                        align="center"
                        h="36px"
                        px={2.5}
                        bg={isDark ? "#141e33" : "white"}
                        border={isDark ? "2px solid white" : "3px solid black"}
                        borderRadius="0"
                        transition="transform 0.15s ease-in-out"
                        _hover={{ transform: "translate(-3px, 2px)" }}
                        _focusWithin={{ transform: "translate(-3px, 3px)" }}
                    >
                        <HiOutlineSearch size={15} color={isDark ? "#94a3b8" : "#475569"} />
                        <Input
                            placeholder="Tìm loài, chi, họ..."
                            value={inputValue}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                            onKeyDown={handleKeyDown}
                            border="none"
                            outline="none"
                            boxShadow="none"
                            fontSize="xs"
                            fontWeight="bold"
                            color={isDark ? "white" : "black"}
                            px={2}
                            h="100%"
                            borderRadius="0"
                            _placeholder={{ color: isDark ? "gray.500" : "gray.400", fontWeight: "normal" }}
                            _focus={{ boxShadow: "none", outline: "none" }}
                        />
                        {isLoading && <Spinner size="xs" color={isDark ? "white" : "black"} />}
                    </Flex>

                    {isOpenSuggestions && inputValue.trim().length > 0 && (
                        <Box
                            position="absolute"
                            top="calc(100% + 6px)"
                            left={0}
                            right={0}
                            bg={isDark ? '#141e33' : '#ffffff'}
                            border={isDark ? "2px solid white" : "2px solid black"}
                            boxShadow={isDark ? "3px 3px 0px white" : "3px 3px 0px black"}
                            maxH="280px"
                            overflowY="auto"
                            zIndex={150}
                            py={1}
                        >
                            {isLoading ? (
                                <Flex align="center" justify="center" p={3}>
                                    <Spinner size="xs" mr={2} />
                                    <Text fontSize="xs" color="gray.400">Đang tải...</Text>
                                </Flex>
                            ) : filteredResults.length > 0 ? (
                                filteredResults.map((item) => {
                                    const itemId = item._id || item.id;
                                    return (
                                        <Flex
                                            key={`${item.levelKey}-${itemId}`}
                                            align="center"
                                            gap={2.5}
                                            px={2.5}
                                            py={2}
                                            cursor="pointer"
                                            _hover={{ bg: GREEN_500, color: 'white' }}
                                            onClick={() => handleSuggestionClick(item)}
                                        >
                                            <Box
                                                w="24px"
                                                h="24px"
                                                overflow="hidden"
                                                bg="gray.200"
                                                border="1px solid black"
                                                flexShrink={0}
                                            >
                                                {item.thumbnail_url ? (
                                                    <Image
                                                        src={resolveImageUrl(item.thumbnail_url)}
                                                        alt=""
                                                        w="100%"
                                                        h="100%"
                                                        objectFit="cover"
                                                    />
                                                ) : (
                                                    <Box w="100%" h="100%" bg={item.theme_color || "gray.400"} />
                                                )}
                                            </Box>
                                            <Box minW={0} flex={1}>
                                                <Text fontSize="xs" fontWeight="700" isTruncated>
                                                    {item.normal_name}
                                                </Text>
                                                <Text fontSize="10px" opacity={0.75} fontStyle="italic" isTruncated>
                                                    {item.science_name}
                                                </Text>
                                            </Box>
                                            <Box
                                                px={1.5}
                                                py={0.5}
                                                bg={isDark ? "white" : "black"}
                                                color={isDark ? "black" : "white"}
                                                fontSize="8px"
                                                fontWeight="900"
                                                textTransform="uppercase"
                                                flexShrink={0}
                                            >
                                                {item.levelLabel}
                                            </Box>
                                        </Flex>
                                    );
                                })
                            ) : (
                                <Box px={3} py={3} textAlign="center">
                                    <Text fontSize="xs" color="gray.400">
                                        Không tìm thấy kết quả
                                    </Text>
                                </Box>
                            )}
                        </Box>
                    )}
                </Box>

                <Box h="1px" bg={isDark ? "rgba(255,255,255,0.15)" : "#e2e8f0"} mb={3.5} />

                <VStack spacing={0} align="stretch">
                    {links.map((link, idx) => (
                        <NeoBrutalistNavItem
                            key={link.path || link.name || idx}
                            link={link}
                            isDark={isDark}
                            onNavigate={onNavigate}
                            searchTerm=""
                        />
                    ))}
                </VStack>
            </Box>
        </Box>
    );
}

export default function Sidebar({ links, searchValue = '', onSearchChange }) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const { open, onOpen, onClose } = useDisclosure();

    return (
        <>
            {/* Mobile Menu Button */}
            <Box
                display={{ base: 'block', md: 'none' }}
                position="fixed"
                top={3}
                left={4}
                zIndex={1200}
            >
                <IconButton
                    onClick={onOpen}
                    aria-label="Open menu"
                    size="sm"
                    bg={isDark ? '#141e33' : '#ffffff'}
                    color={isDark ? '#e2e8f0' : '#0f172a'}
                    border={isDark ? "2px solid white" : "2.5px solid black"}
                    borderRadius="0"
                    boxShadow={isDark ? "2px 2px 0px white" : "2px 2px 0px black"}
                    _hover={{ bg: isDark ? '#1b2755' : '#f1f5f9' }}
                >
                    <Icon as={LuMenu} boxSize={5} />
                </IconButton>
            </Box>

            <Box
                display={{ base: 'none', md: 'block' }}
                position="fixed"
                top="60px"
                left={0}
                h="calc(100vh - 60px)"
                zIndex={90}
                w={{ md: '240px' }}
            >
                <SidebarContent
                    links={links}
                    isDark={isDark}
                    searchValue={searchValue}
                    onSearchChange={onSearchChange}
                />
            </Box>

            <Box
                display={{ base: 'block', md: 'none' }}
                position="fixed"
                top="60px"
                left={open ? 0 : '-240px'}
                w="240px"
                h="calc(100vh - 60px)"
                zIndex={2000}
                transition="left 0.3s ease"
            >
                <SidebarContent
                    links={links}
                    isDark={isDark}
                    onNavigate={onClose}
                    searchValue={searchValue}
                    onSearchChange={onSearchChange}
                />
            </Box>

            {/* Backdrop */}
            {open && (
                <Box
                    display={{ base: 'block', md: 'none' }}
                    position="fixed"
                    inset={0}
                    bg="rgba(0,0,0,0.4)"
                    zIndex={1500}
                    onClick={onClose}
                />
            )}
        </>
    );
}