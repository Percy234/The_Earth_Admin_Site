import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import KINGDOM_API from "../../services/kingdom.api";
import PHYLUM_API from "../../services/phylum.api";

const CONFIG = {
    levelKey: "phylum",
    levelName: "Ngành",
    api: PHYLUM_API,
    createMethod: "createPhylum",
    updateMethod: "updatePhylum",
    parentConfig: {
        field: "kingdom_id",
        label: "Thuộc giới",
        placeholder: "-- Chọn giới --",
        api: KINGDOM_API
    },
    isSpecies: false
};

export default function AddPhylum() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
