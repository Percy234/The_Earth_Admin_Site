import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import CLASS_API from "../../services/class.api";
import ORDER_API from "../../services/order.api";

const CONFIG = {
    levelKey: "order",
    levelName: "Bộ",
    api: ORDER_API,
    createMethod: "createOrder",
    updateMethod: "updateOrder",
    parentConfig: {
        field: "class_id",
        label: "Thuộc lớp",
        placeholder: "-- Chọn lớp --",
        api: CLASS_API
    },
    isSpecies: false
};

export default function AddOrder() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
