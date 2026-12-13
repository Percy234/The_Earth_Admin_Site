import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import ORDER_API from "../../services/order.api";
import FAMILY_API from "../../services/family.api";

const CONFIG = {
    levelKey: "family",
    levelName: "Họ",
    api: FAMILY_API,
    createMethod: "createFamily",
    updateMethod: "updateFamily",
    parentConfig: {
        field: "order_id",
        label: "Thuộc bộ",
        placeholder: "-- Chọn bộ --",
        api: ORDER_API
    },
    isSpecies: false
};

export default function AddFamily() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
