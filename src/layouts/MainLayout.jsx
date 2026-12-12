import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Box } from '@chakra-ui/react';
import { useTheme } from 'next-themes';
import ScrollToTop from '../components/ui/ScrollToTop';
import Sidebar from '../components/ui/Sidebar';
import TopNavbar from '../components/ui/TopNavbar';
import { Toaster } from '../components/ui/Toaster';

export default function MainLayout() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const links = [
        { name: 'Tổng quan', path: '/' },
        { name: 'Danh sách', path: '/kingdoms/manage' },
        {
            name: 'Thêm mới',
            subLinks: [
                { name: 'Thêm giới mới', path: '/kingdoms/addKingdom' },
                { name: 'Thêm ngành mới', path: '/phylums/addPhylum' },
                { name: 'Thêm lớp mới', path: '/classes/addClass' },
                { name: 'Thêm bộ mới', path: '/orders/addOrder' },
                { name: 'Thêm họ mới', path: '/families/addFamily' },
                { name: 'Thêm chi mới', path: '/genuses/addGenus' },
                { name: 'Thêm loài mới', path: '/species/addSpecies' },
            ]
        }
    ];

    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const searchKeyword = searchParams.get('search') || '';

    const handleSearchChange = (value, tab) => {
        if (tab) {
            const params = new URLSearchParams();
            params.set('tab', tab);
            if (value) params.set('search', value);
            navigate(`/kingdoms/manage?${params.toString()}`);
            return;
        }
        if (location.pathname !== '/kingdoms/manage') {
            navigate(`/kingdoms/manage?search=${encodeURIComponent(value)}`);
        } else {
            const nextParams = new URLSearchParams(searchParams);
            if (value) nextParams.set('search', value);
            else nextParams.delete('search');
            setSearchParams(nextParams);
        }
    };

    return (
        <Box minH="100vh" bg={isDark ? '#141e33' : '#f5f7fb'}>
            <Box display="flex" minH="100vh">
                <Sidebar
                    links={links}
                    searchValue={searchKeyword}
                    onSearchChange={handleSearchChange}
                />

                <Box flex="1" minW="0" ml={{ base: 0, md: '240px' }} display="flex" flexDirection="column">
                    <Box
                        position="fixed"
                        top={0}
                        left={0}
                        right={0}
                        zIndex={100}
                        bg={isDark ? '#141e33' : '#f5f7fb'}
                        borderBottom="1px solid"
                        borderColor={isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)'}
                    >
                        <TopNavbar />
                    </Box>

                    {/* Spacer to push content down below the fixed header */}
                    <Box h="60px" />

                    <Box flex="1">
                        <ScrollToTop />
                        <Outlet />
                    </Box>
                    <Toaster />
                </Box>
            </Box>
        </Box>
    );
}