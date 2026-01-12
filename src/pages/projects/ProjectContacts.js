import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import { Paper, TableContainer, Table, TableBody, TableHead, TableRow, TableCell, TablePagination, IconButton } from '@mui/material';
import { Delete, AddBox } from "@mui/icons-material";
import { get, post, del } from '../../utils/httpHelper';
import loader from "../../assets/images/table-loader.gif";
import useAuth from "../../hooks/useAuth";
import ContactCreate from "../contacts/ContactCreate";
import CompanyCreate from "../companies/CompanyCreate";
import getCompanies from '../../assets/data/company/companies.json';
import getProjectContacts from '../../assets/data/project/project-contacts.json';
import getProjectEligibleContacts from '../../assets/data/project/project-eligible-contacts.json';

const ProjectContacts = ({ projectGuid }) => {
    const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [loading, setLoading] = useState(false);
    const [projectContacts, setProjectContacts] = useState([]);
    const [filteredProjectContacts, setFilteredProjectContacts] = useState([]);
    const [eligibleContacts, setEligibleContacts] = useState([]);
    const [filteredEligibleContacts, setFilteredEligibleContacts] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [selectedRow, setSelectedRow] = useState("");
    const [showCreateContact, setShowCreateContact] = useState(false);
    const [showCreateCompany, setShowCreateCompany] = useState(false);
    const notifySuccess = (message) => toast.success(message);
    const notifyError = (message) => toast.error(message);

    const [pContactsPage, setPContactsPage] = useState(0);
    const [pContactsRowsPerPage, setPContactsRowsPerPage] = useState(10);

    const [eContactsPage, setEContactsPage] = useState(0);
    const [eContactsRowsPerPage, setEContactsRowsPerPage] = useState(10);

    const [projectFilterText, setProjectFilterText] = useState("");
    const [eligibleFilterText, setEligibleFilterText] = useState("");

    useMemo(() => {
        const filteredContacts = projectContacts.filter((item) =>
            item.contact?.name?.toLowerCase().includes(projectFilterText.toLowerCase()) ||
            item.contact?.title?.toLowerCase().includes(projectFilterText.toLowerCase()) ||
            item.contact?.company?.name?.toLowerCase().includes(projectFilterText.toLowerCase()) ||
            item.contact?.email?.toLowerCase().includes(projectFilterText.toLowerCase()) ||
            item.contact?.phone?.toLowerCase().includes(projectFilterText.toLowerCase())
        );
        setFilteredProjectContacts(filteredContacts);
    }, [projectContacts, projectFilterText]);

    useMemo(() => {
        const filteredContacts = eligibleContacts.filter((item) =>
            item.name?.toLowerCase().includes(eligibleFilterText.toLowerCase()) ||
            item.title?.toLowerCase().includes(eligibleFilterText.toLowerCase()) ||
            item.company?.name?.toLowerCase().includes(eligibleFilterText.toLowerCase()) ||
            item.email?.toLowerCase().includes(eligibleFilterText.toLowerCase()) ||
            item.phone?.toLowerCase().includes(eligibleFilterText.toLowerCase())
        );
        setFilteredEligibleContacts(filteredContacts);
    }, [eligibleContacts, eligibleFilterText]);

    const handleChangePContactsPage = (event, newPage) => {
        setPContactsPage(newPage);
    };

    const handleChangePContactsRowsPerPage = (event) => {
        setPContactsRowsPerPage(+event.target.value);
        setPContactsPage(0);
    };

    const handleChangeEContactsPage = (event, newPage) => {
        setEContactsPage(newPage);
    };

    const handleChangeEContactsRowsPerPage = (event) => {
        setEContactsRowsPerPage(+event.target.value);
        setEContactsPage(0);
    };

    useEffect(() => {
        let timer;
        (async () => {
            setLoading(true);
            // const eligibleContactsRes = await get(`/api/Project/Contact/GetEligibleContacts/${projectGuid}`);
            // const projectContactsRes = await get(`/api/Project/Contact/GetByProject/${projectGuid}`);
            setEligibleContacts(getProjectEligibleContacts.data);
            setProjectContacts(getProjectContacts.data);
            timer = setTimeout(() => {
                setLoading(false);
            }, 1000);

            // const companiesRes = await get('/api/Company/GetAll');
            setCompanies(getCompanies.data);
        })();

        return () => clearTimeout(timer);
    }, [projectGuid]);

    const handleAddContact = async (row) => {
        setSelectedRow(row.guid);
        try {
            const res = await post("/api/Project/Contact/Attach",
                {
                    projectGuid,
                    contactGuid: row.guid
                });
            if (res?.success === true) {
                setSelectedRow("");
                const eligibleContactsRes = await get(`/api/Project/Contact/GetEligibleContacts/${projectGuid}`);
                const projectContactsRes = await get(`/api/Project/Contact/GetByProject/${projectGuid}`);
                setEligibleContacts(eligibleContactsRes?.data);
                setProjectContacts(projectContactsRes?.data);
                notifySuccess("Added Contact Successfully");
            }
        }
        catch (error) {
            setSelectedRow("");
            notifyError(error?.response?.data?.message);
        }
    }

    const handleDeleteContact = async (row) => {
        setSelectedRow(row.guid);
        try {
            const res = await del(`/api/Project/Contact/${row.guid}/Delete`);
            if (res?.success === true) {
                setSelectedRow("");
                const eligibleContactsRes = await get(`/api/Project/Contact/GetEligibleContacts/${projectGuid}`);
                const projectContactsRes = await get(`/api/Project/Contact/GetByProject/${projectGuid}`);
                setEligibleContacts(eligibleContactsRes?.data);
                setProjectContacts(projectContactsRes?.data);
                notifySuccess("Deleted Contact Successfully");
            }
        }
        catch (error) {
            setSelectedRow("");
            notifyError(error?.response?.data?.message);
        }
    }

    return (
        <>
            {loading ?
                <img
                    src={loader}
                    className="center"
                    alt="Loading..."
                />
                :
                <>
                    {myPermissions.some(i => i.name === "ReadProjectContact") &&
                        <div>
                            <h4>Project Contacts</h4>
                            <div
                                className="input-group input-group-sm"
                                style={{ width: 250 }}
                            >
                                <input
                                    type="text"
                                    className="form-control float-right"
                                    placeholder="Search"
                                    onChange={(e) => setProjectFilterText(e.target.value)}
                                />
                            </div>
                            <TableContainer component={Paper} sx={{ marginTop: '12px' }}>
                                <Table aria-label="simple table">
                                    <TableHead>
                                        <TableRow sx={{ borderTop: 1, borderColor: 'rgb(224 224 224)' }}>
                                            <TableCell sx={{ paddingY: '4px' }}>Name</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Title</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Company</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Email</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Phone</TableCell>
                                            <TableCell
                                                hidden={!myPermissions.some(i => i.name === "DeleteProjectContact")}
                                                sx={{ paddingY: '4px', textAlign: 'center' }}
                                            >
                                                Remove
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    {projectContacts?.length > 0 &&
                                        <TableBody>
                                            {filteredProjectContacts?.slice(pContactsPage * pContactsRowsPerPage, pContactsPage * pContactsRowsPerPage + pContactsRowsPerPage)?.map((row) => (
                                                <TableRow
                                                    key={row.guid}
                                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                                >
                                                    <TableCell component="th" scope="row" sx={{ paddingY: '4px' }}>{row.contact?.name}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.contact?.title}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.contact?.company?.name}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.contact?.email}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.contact?.phone}</TableCell>
                                                    <TableCell
                                                        hidden={!myPermissions.some(i => i.name === "DeleteProjectContact")}
                                                        sx={{ paddingY: '4px', textAlign: 'center' }}
                                                    >
                                                        <IconButton
                                                            aria-label="delete"
                                                            sx={{ padding: '0px', cursor: 'pointer', color: 'rgb(211, 47, 47)' }}
                                                            disabled={row.guid === selectedRow}
                                                            onClick={() => handleDeleteContact(row)}
                                                        >
                                                            <Delete />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>}
                                </Table>
                            </TableContainer>
                            <TablePagination
                                rowsPerPageOptions={[10, 25, 100]}
                                component="div"
                                count={filteredProjectContacts.length}
                                rowsPerPage={pContactsRowsPerPage}
                                page={pContactsPage}
                                onPageChange={handleChangePContactsPage}
                                onRowsPerPageChange={handleChangePContactsRowsPerPage}
                            />
                            {projectContacts?.length < 1 &&
                                <div className="text-center text-gray my-3">
                                    <span className="h3">{':('}</span>
                                    <p className="font-italic">Sorry, no contacts have been added to this project. Please add contacts from the list below.</p>
                                    <hr />
                                </div>}
                        </div>}

                    {myPermissions.some(i => i.name === "CreateProjectContact") &&
                        <div style={{ marginTop: '24px' }}>
                            <h4>Available Stakeholder Contacts</h4>
                            <p className="font-italic text-gray">Add contact by clicking the add icon under "Add to Project". If you are unable to find the company, please make sure it is added under the stakeholder section. You can also add a <u className="text-primary" style={{ cursor: 'pointer' }} onClick={() => setShowCreateContact(true)}>New Contact</u> or add a <u className="text-primary" style={{ cursor: 'pointer' }} onClick={() => setShowCreateCompany(true)}>New Company</u></p>
                            <div
                                className="input-group input-group-sm"
                                style={{ width: 250 }}
                            >
                                <input
                                    type="text"
                                    className="form-control float-right"
                                    placeholder="Search"
                                    onChange={(e) => setEligibleFilterText(e.target.value)}
                                />
                            </div>
                            <TableContainer component={Paper} sx={{ marginTop: '12px' }}>
                                <Table aria-label="simple table">
                                    <TableHead>
                                        <TableRow sx={{ borderTop: 1, borderColor: 'rgb(224 224 224)' }}>
                                            <TableCell sx={{ paddingY: '4px' }}>Name</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Title</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Company</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Email</TableCell>
                                            <TableCell sx={{ paddingY: '4px' }}>Phone</TableCell>
                                            <TableCell sx={{ paddingY: '4px', textAlign: 'center' }}>Add to Project</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    {eligibleContacts?.length > 0 &&
                                        <TableBody>
                                            {filteredEligibleContacts?.slice(eContactsPage * eContactsRowsPerPage, eContactsPage * eContactsRowsPerPage + eContactsRowsPerPage)?.map((row) => (
                                                <TableRow
                                                    key={row.guid}
                                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                                >
                                                    <TableCell component="th" scope="row" sx={{ paddingY: '4px' }}>{row.name}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.title}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row?.company?.name}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.email}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px' }}>{row.phone}</TableCell>
                                                    <TableCell sx={{ paddingY: '4px', textAlign: 'center' }}>
                                                        <IconButton
                                                            aria-label="add"
                                                            sx={{ padding: '0px', cursor: 'pointer', color: 'green' }}
                                                            disabled={row.guid === selectedRow}
                                                            onClick={() => handleAddContact(row)}
                                                        >
                                                            <AddBox />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>}
                                </Table>
                            </TableContainer>
                            <TablePagination
                                rowsPerPageOptions={[10, 25, 100]}
                                component="div"
                                count={filteredEligibleContacts.length}
                                rowsPerPage={eContactsRowsPerPage}
                                page={eContactsPage}
                                onPageChange={handleChangeEContactsPage}
                                onRowsPerPageChange={handleChangeEContactsRowsPerPage}
                            />
                            {eligibleContacts?.length < 1 &&
                                <div className="text-center text-gray my-3">
                                    <span className="h3">{':('}</span>
                                    <p className="font-italic">Sorry, no eligible contacts were found for this project.</p>
                                    <hr />
                                </div>}
                        </div>}
                </>
            }

            <ContactCreate
                showCreate={showCreateContact}
                setShowCreate={setShowCreateContact}
                projectGuid={projectGuid}
                setEligibleContacts={setEligibleContacts}
                setAlert={setAlert}
                setColor={setColor}
                setSeverity={setSeverity}
                setAlertMessage={setAlertMessage}
            />

            <Modal
                size="lg"
                show={showCreateCompany}
                className="pt-5 pb-2"
                backdrop="static"
                style={{ zIndex: '1201' }}
                onHide={() => setShowCreateCompany(false)}
            >
                <Modal.Header closeButton></Modal.Header>
                <Modal.Body>
                    <CompanyCreate
                        setModalIsOpen={setShowCreateCompany}
                        companies={companies}
                    />
                </Modal.Body>
            </Modal>

        </>
    );
};

export default ProjectContacts;