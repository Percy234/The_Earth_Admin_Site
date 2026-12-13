import { Box, Flex, Grid, GridItem, HStack, Text } from "@chakra-ui/react";
import { CONSERVATION_STATUS_OPTIONS } from "../../config/data.config";

export default function SpeciesProfilePreview({ formData }) {
    const statusInfo = CONSERVATION_STATUS_OPTIONS.find(
        (s) => s.value === formData.conservation_status
    );
    const otherNames = Array.isArray(formData.other_names) ? formData.other_names : [];
    const habitat = Array.isArray(formData.habitat) ? formData.habitat : [];
    const distribution = Array.isArray(formData.distribution) ? formData.distribution : [];
    const traits = Array.isArray(formData.traits)
        ? formData.traits.filter((t) => t?.label?.trim() || t?.value?.trim())
        : [];

    const metrics = [
        formData.average_size?.value
            ? {
                  label: "Kích thước",
                  value: `${formData.average_size.value} ${formData.average_size.unit || ""}`.trim()
              }
            : null,
        formData.average_weight?.value
            ? {
                  label: "Cân nặng",
                  value: `${formData.average_weight.value} ${formData.average_weight.unit || ""}`.trim()
              }
            : null,
        formData.lifespan?.value
            ? {
                  label: "Tuổi thọ",
                  value: `${formData.lifespan.value} ${formData.lifespan.unit || ""}`.trim()
              }
            : null,
        ...traits.map((t) => ({
            label: t.label || "Thuộc tính",
            value: t.value ? `${t.value} ${t.unit || ""}`.trim() : "Chưa nhập"
        }))
    ].filter(Boolean);

    const hasAnyData =
        Boolean(statusInfo) ||
        otherNames.length > 0 ||
        metrics.length > 0 ||
        habitat.length > 0 ||
        distribution.length > 0;

    return (
        <Box
            w="100%"
            bg="#0b1120"
            color="white"
            px={10}
            py={5}
            borderTop="1px solid rgba(255, 255, 255, 0.08)"
            borderBottom="1px solid rgba(255, 255, 255, 0.08)"
        >
            <Flex align="center" justify="space-between" flexWrap="wrap" gap={3} mb={hasAnyData ? 4 : 0}>
                <HStack spacing={2.5} flexWrap="wrap">
                    <Text
                        fontSize="xs"
                        fontWeight="900"
                        textTransform="uppercase"
                        letterSpacing="wider"
                        color="#C8AA6E"
                    >
                        Hồ Sơ Loài
                    </Text>
                    {statusInfo && (
                        <Flex
                            align="center"
                            gap={1.5}
                            px={2.5}
                            py={0.5}
                            bg={statusInfo.color}
                            color="white"
                            fontSize="xs"
                            fontWeight="800"
                        >
                            <Text>{statusInfo.value}</Text>
                            <Text opacity={0.9}>• {statusInfo.label}</Text>
                        </Flex>
                    )}
                </HStack>

                {otherNames.length > 0 && (
                    <HStack spacing={1.5} flexWrap="wrap">
                        <Text fontSize="xs" color="#94a3b8" fontWeight="600">
                            Tên khác:
                        </Text>
                        {otherNames.map((name, idx) => (
                            <Box
                                key={`${name}-${idx}`}
                                px={2}
                                py={0.5}
                                bg="rgba(255, 255, 255, 0.08)"
                                border="1px solid rgba(255, 255, 255, 0.14)"
                                fontSize="xs"
                                fontWeight="600"
                            >
                                {name}
                            </Box>
                        ))}
                    </HStack>
                )}
            </Flex>

            {!hasAnyData ? (
                <Text fontSize="xs" color="#64748b" fontStyle="italic" mt={2}>
                    Chọn tình trạng bảo tồn, chỉ số sinh học hoặc bộ mẫu thuộc tính ở thanh công cụ bên phải để hiển thị Hồ Sơ Loài tại đây.
                </Text>
            ) : (
                <>
                    {metrics.length > 0 && (
                        <Grid
                            templateColumns={{ base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }}
                            gap={3}
                            mb={habitat.length > 0 || distribution.length > 0 ? 4 : 0}
                        >
                            {metrics.map((metric, idx) => (
                                <GridItem
                                    key={`${metric.label}-${idx}`}
                                    bg="rgba(255, 255, 255, 0.04)"
                                    border="1px solid rgba(255, 255, 255, 0.1)"
                                    px={3.5}
                                    py={2.5}
                                >
                                    <Text
                                        fontSize="10px"
                                        fontWeight="800"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                        color="#94a3b8"
                                    >
                                        {metric.label}
                                    </Text>
                                    <Text fontSize="sm" fontWeight="700" color="white" mt={0.5}>
                                        {metric.value}
                                    </Text>
                                </GridItem>
                            ))}
                        </Grid>
                    )}

                    {(habitat.length > 0 || distribution.length > 0) && (
                        <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={4}>
                            {habitat.length > 0 && (
                                <Box>
                                    <Text
                                        fontSize="10px"
                                        fontWeight="800"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                        color="#94a3b8"
                                        mb={1.5}
                                    >
                                        Môi trường sống
                                    </Text>
                                    <HStack spacing={1.5} flexWrap="wrap">
                                        {habitat.map((h, idx) => (
                                            <Box
                                                key={`${h}-${idx}`}
                                                px={2.5}
                                                py={0.5}
                                                bg="rgba(56, 161, 105, 0.2)"
                                                border="1px solid rgba(56, 161, 105, 0.5)"
                                                color="#86efac"
                                                fontSize="xs"
                                                fontWeight="600"
                                            >
                                                {h}
                                            </Box>
                                        ))}
                                    </HStack>
                                </Box>
                            )}

                            {distribution.length > 0 && (
                                <Box>
                                    <Text
                                        fontSize="10px"
                                        fontWeight="800"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                        color="#94a3b8"
                                        mb={1.5}
                                    >
                                        Phân bố địa lý
                                    </Text>
                                    <HStack spacing={1.5} flexWrap="wrap">
                                        {distribution.map((d, idx) => (
                                            <Box
                                                key={`${d}-${idx}`}
                                                px={2.5}
                                                py={0.5}
                                                bg="rgba(200, 170, 110, 0.16)"
                                                border="1px solid rgba(200, 170, 110, 0.45)"
                                                color="#fde68a"
                                                fontSize="xs"
                                                fontWeight="600"
                                            >
                                                {d}
                                            </Box>
                                        ))}
                                    </HStack>
                                </Box>
                            )}
                        </Grid>
                    )}
                </>
            )}
        </Box>
    );
}
