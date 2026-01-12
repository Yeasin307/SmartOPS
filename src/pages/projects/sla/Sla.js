import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import { Tabs, Tab, Box } from '@mui/material';
// import { get } from "../../../utils/httpHelper";
import loader from "../../../assets/images/table-loader.gif";
import TabPanel from "./TabPanel";
import SlaCreate from "./SlaCreate";
import useAuth from "../../../hooks/useAuth";
import getProjectSlas from '../../../assets/data/project/project-slas.json';

const Sla = ({ projectGuid, setProject }) => {
    const { myPermissions } = useAuth();
    const [slas, setSlas] = useState([]);
    const [value, setValue] = useState(0);
    const [createMode, setCreateMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        let timer;
        (async () => {
            setLoading(true);
            // const res = await get(`/GetByProject/${projectGuid}`);
            setSlas(getProjectSlas.data);
            setCreateMode(getProjectSlas.data.length === 0 ? true : false);
            timer = setTimeout(() => {
                setLoading(false);
            }, 1000);
        })();

        return () => clearTimeout(timer);
    }, [projectGuid, refresh]);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    function a11yProps(index) {
        return {
            id: `simple-tab-${index}`,
            'aria-controls': `simple-tabpanel-${index}`,
        };
    }

    return (
        <>
            {loading ?
                <img
                    src={loader}
                    className="center"
                    alt="Loading..."
                />
                : <Box>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', display: 'flex' }}>

                        <Box
                            sx={{
                                borderBottom: createMode ? '3px solid #1976d2' : 'none',
                                cursor: 'pointer'
                            }}
                            onClick={() => {
                                setCreateMode(true);
                                setValue(null);
                            }}
                            hidden={!myPermissions.some(i => i.name === "CreateSla")}
                        >
                            <AddIcon
                                sx={{
                                    marginX: '36px',
                                    marginTop: '8px',
                                    fontSize: '32px',
                                    fontWeight: 'bold',
                                    color: 'white',
                                    backgroundColor: '#007bff'
                                }}
                            />
                        </Box>

                        <Tabs
                            className="sla-tabs"
                            value={value}
                            onChange={handleChange}
                            variant="scrollable"
                            scrollButtons="auto"
                            aria-label="scrollable auto tabs example"
                            hidden={!myPermissions.some(i => i.name === "ReadSla")}
                        >
                            {slas?.map((sla, i) =>
                                <Tab
                                    key={i}
                                    label={sla.termName}
                                    {...a11yProps(i)}
                                    onClick={() => setCreateMode(false)}
                                />
                            )}
                        </Tabs>

                    </Box>

                    {slas?.map((sla, i) =>
                        <TabPanel
                            key={i}
                            createMode={createMode}
                            projectGuid={projectGuid}
                            setProject={setProject}
                            sla={sla}
                            slas={slas}
                            setSlas={setSlas}
                            refresh={refresh}
                            setRefresh={setRefresh}
                            value={value}
                            index={i}
                        />
                    )}

                    <SlaCreate
                        myPermissions={myPermissions}
                        createMode={createMode}
                        setCreateMode={setCreateMode}
                        projectGuid={projectGuid}
                        setProject={setProject}
                        slas={slas}
                        setSlas={setSlas}
                        setValue={setValue}
                    />

                </Box>
            }
        </>
    );
};

export default Sla;