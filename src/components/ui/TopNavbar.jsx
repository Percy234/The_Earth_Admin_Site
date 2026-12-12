import { NavLink } from 'react-router-dom';
import {
    Flex,
    Switch,
    Image,
    Text,
} from '@chakra-ui/react';
import { useTheme } from 'next-themes';
import { HiMoon, HiSun } from 'react-icons/hi';

export default function TopNavbar({
    showThemeToggle = true,
}) {
    const { theme, setTheme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <Flex
            direction="row"
            align="center"
            justify="space-between"
            wrap="nowrap"
            h={{ base: 'auto', md: '60px' }}
            gap={3}
            ps={{ base: '64px', md: 4 }}
            pe={4}
            py={3}
            w="100%"
        >
            <Flex align="center" minW="200px" flexShrink={0} pl={{ base: 0, md: 3 }}>
                <NavLink to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <Flex align="center" gap={2.5}>
                        <Image
                            src={isDark ? "/images/logo/earth-white.svg" : "/images/logo/earth-black.svg"}
                            alt="Logo Trái Đất"
                            boxSize="32px"
                            objectFit="contain"
                        />
                        <Text fontSize="md" fontWeight="800" lineHeight="1.1" textTransform="uppercase" letterSpacing="0.5px">
                            Trái Đất
                        </Text>
                    </Flex>
                </NavLink>
            </Flex>

            <Flex align="center" gap={4} flex="0 0 auto" marginStart="auto">
                {showThemeToggle && (
                    <Switch.Root
                        size='lg'
                        checked={theme === 'dark'}
                        onCheckedChange={(e) => setTheme(e.checked ? 'dark' : 'light')}
                    >
                        <Switch.HiddenInput />
                        <Switch.Control>
                            <Switch.Thumb>
                                <Switch.ThumbIndicator fallback={<HiSun />}>
                                    <HiMoon />
                                </Switch.ThumbIndicator>
                            </Switch.Thumb>
                        </Switch.Control>
                    </Switch.Root>
                )}
            </Flex>
        </Flex>
    );
}
