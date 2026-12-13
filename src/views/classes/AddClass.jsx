import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import PHYLUM_API from "../../services/phylum.api";
import CLASS_API from "../../services/class.api";

const CONFIG = {
    levelKey: "class",
    levelName: "Lớp",
    api: CLASS_API,
    createMethod: "createClass",
    updateMethod: "updateClass",
    parentConfig: {
        field: "phylum_id",
        label: "Thuộc ngành",
        placeholder: "-- Chọn ngành --",
        api: PHYLUM_API
    },
    isSpecies: false
};

export default function AddClass() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
