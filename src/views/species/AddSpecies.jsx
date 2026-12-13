import TaxonomyCmsEditor from "../../components/form/TaxonomyCmsEditor";
import GENUS_API from "../../services/genus.api";
import SPECIES_API from "../../services/species.api";

const CONFIG = {
    levelKey: "species",
    levelName: "Loài",
    api: SPECIES_API,
    createMethod: "createSpecies",
    updateMethod: "updateSpecies",
    parentConfig: {
        field: "genus_id",
        label: "Thuộc chi",
        placeholder: "-- Chọn chi --",
        api: GENUS_API
    },
    isSpecies: true
};

export default function AddSpecies() {
    return <TaxonomyCmsEditor config={CONFIG} />;
}
