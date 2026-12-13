import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import FAMILY_API from "../../services/family.api";
import GENUS_API from "../../services/genus.api";

const CONFIG = {
    levelKey: "genus",
    levelName: "Chi",
    api: GENUS_API,
    createMethod: "createGenus",
    updateMethod: "updateGenus",
    parentConfig: {
        field: "family_id",
        label: "Thuộc họ",
        placeholder: "-- Chọn họ --",
        api: FAMILY_API
    },
    isSpecies: false
};

export default function AddGenus() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
