import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import KINGDOM_API from "../../services/kingdom.api";

const CONFIG = {
    levelKey: "kingdom",
    levelName: "Giới",
    api: KINGDOM_API,
    createMethod: "createKingdom",
    updateMethod: "updateKingdom",
    parentConfig: null,
    isSpecies: false
};

export default function AddKingdom() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
