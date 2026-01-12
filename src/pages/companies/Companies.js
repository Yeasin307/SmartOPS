import { useEffect, useState, useMemo } from "react";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs } from '@mui/material';
import { Link } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { Visibility, Edit, CheckCircle } from '@mui/icons-material';
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { put } from "../../utils/httpHelper";
import getCompanies from "../../assets/data/company/companies.json";
import CompanyCreate from "./CompanyCreate";
import CompanyView from "./CompanyView";
import CompanyEdit from "./CompanyEdit";
import useAuth from "../../hooks/useAuth";

const Company = () => {
    const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [company, setCompany] = useState({});
    const [formType, setFormType] = useState("");
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
    const [contentGuid, setContentGuid] = useState("");
    const [loader, showLoader, hideLoader] = useFullPageLoader();
    const [modalTitle, setModalTitle] = useState("");

    useEffect(() => {
        let timer;
        (async () => {
            document.title = "Companies";
            showLoader();
            // const res = await axios.get('/api/Company/GetAll');
            setCompanies(getCompanies.data);
            timer = setTimeout(() => {
                hideLoader();
            }, 1000);
        })();

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const setModalForm = () => {
        setModalTitle("Create New Company");
        setFormType("create");
        setModalIsOpen(true);
    };

    const setModalView = (row) => {
        setModalTitle(`Viewing Company : ${row.name}`);
        setContentGuid(row.guid);
        setFormType("view");
        setModalIsOpen(true);
    };

    const setModalContent = (row) => {
        setModalTitle(`Update Company : ${row.name}`);
        setContentGuid(row.guid);
        setFormType("edit");
        setModalIsOpen(true);
    };

    const changeActiveStatus = (row) => {
        setCompany(row);
        setConfirmationModalOpen(true);
    }

    const handleChangeActiveStatus = () => {
        put(`/api/Company/${company?.guid}/updateStatus`, {})
            .then((res) => {
                if (res?.success === true) {
                    setConfirmationModalOpen(false);
                    setColor("info");
                    setSeverity("success");
                    setAlertMessage("Updated Status Successfully");
                    setAlert(true);
                    const updatedCompanies = companies.map(com => {
                        if (com.guid === company?.guid) {
                            com.isActive = !com.isActive;
                        }
                        return com;
                    });
                    setCompanies(updatedCompanies);
                }
            })
    }

    const columns = useMemo(
        () => [
            {
                accessorKey: 'code',
                header: 'COMPANY ID',
                size: 100
            },
            {
                accessorKey: 'name',
                header: 'NAME',
                size: 150
            },
            {
                accessorKey: 'companyType.type',
                header: 'TYPE',
                size: 150
            },
            {
                accessorKey: 'address.fullAddress',
                header: 'FULL ADDRESS',
                size: 300
            },
            {
                accessorKey: 'isActive',
                header: 'STATUS',
                size: 100,
                muiTableHeadCellProps: {
                    align: 'center',
                },
                muiTableBodyCellProps: {
                    align: 'center',
                },
                Cell: ({ row }) => (
                    <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
                )
            }
        ], []);

    return (
        <div>
            {loader}
            <Breadcrumbs
                aria-label="breadcrumb"
                sx={{
                    color: 'black',
                    backgroundColor: '#d1e0e0',
                    height: '36px',
                    padding: '8px'
                }}
            >
                <Link
                    to="/"
                    style={{ color: 'black', fontWeight: 'bold' }}
                >
                    Home
                </Link>
                <Typography
                    sx={{ color: 'black' }}
                >
                    Companies
                </Typography>
            </Breadcrumbs>

            <div className="text-right my-2">
                <button
                    onClick={() => setModalForm()}
                    className="btn btn-sm btn-primary"
                    hidden={!myPermissions.some(i => i.name === "CreateCompany")}
                >
                    <i className="fas fa fa-plus"> </i> CREATE NEW
                </button>
            </div>

            <Modal
                size="lg"
                show={modalIsOpen}
                className="pt-5 pb-2"
                backdrop="static"
                style={{ zIndex: '1201' }}
                onHide={() => setModalIsOpen(false)}
            >
                <Modal.Header closeButton>{modalTitle}</Modal.Header>
                <Modal.Body>
                    {formType === "create" ?
                        <CompanyCreate
                            setModalIsOpen={setModalIsOpen}
                            companies={companies}
                            setCompanies={setCompanies}
                        /> :
                        formType === "view" ?
                            <CompanyView
                                contentGuid={contentGuid}
                            /> :
                            <CompanyEdit
                                contentGuid={contentGuid}
                                setModalIsOpen={setModalIsOpen}
                                companies={companies}
                                setCompanies={setCompanies}
                            />
                    }
                </Modal.Body>
            </Modal>

            {myPermissions.some(i => i.name === "ReadCompany") &&
                <MaterialReactTable
                    columns={columns}
                    data={companies}
                    enableColumnFilterModes
                    enableColumnOrdering
                    enablePinning
                    enableStickyHeader
                    enableStickyFooter
                    enableRowActions
                    positionActionsColumn="last"
                    getRowId={(row) => row.guid}
                    muiTableContainerProps={{ sx: { maxHeight: '750px' } }}
                    muiTablePaginationProps={{
                        rowsPerPageOptions: [10, 20, 50, 100]
                    }}
                    initialState={{
                        showColumnFilters: false,
                        pagination: { pageSize: 100, pageIndex: 0 }
                    }}
                    renderRowActionMenuItems={({ row, closeMenu }) => [
                        <MenuItem
                            key={0}
                            onClick={async () => {
                                await closeMenu();
                                setModalView(row.original);
                            }}
                            sx={{ m: 0 }}
                        >
                            <ListItemIcon>
                                <Visibility sx={{ color: 'green' }} />
                            </ListItemIcon>
                            View Company
                        </MenuItem>,
                        <MenuItem
                            key={1}
                            onClick={async () => {
                                await closeMenu();
                                setModalContent(row.original);
                            }}
                            sx={{ m: 0 }}
                            hidden={!myPermissions.some(i => i.name === "UpdateCompany")}
                        >
                            <ListItemIcon>
                                <Edit sx={{ color: 'blue' }} />
                            </ListItemIcon>
                            Edit Company
                        </MenuItem>,
                        <MenuItem
                            key={2}
                            onClick={async () => {
                                await closeMenu();
                                changeActiveStatus(row.original);
                            }}
                            sx={{ m: 0 }}
                            hidden={!myPermissions.some(i => i.name === "UpdateCompany")}
                        >
                            <ListItemIcon>
                                <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
                            </ListItemIcon>
                            Change Status
                        </MenuItem>
                    ]}
                />}

            <Modal
                size="sm"
                show={confirmationModalOpen}
                className="my-5 py-5"
                backdrop='static'
                style={{ zIndex: '1201' }}
            >

                <Modal.Body className="text-center">
                    <Typography variant="h6">Are you sure to {company?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
                    <CheckCircle
                        sx={{ color: company?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
                    />
                </Modal.Body>

                <Modal.Footer className="border-top-0 center mt-0 pt-0">
                    <Button
                        variant="secondary"
                        style={{ width: '100px' }}
                        onClick={() => setConfirmationModalOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        style={{ width: '100px' }}
                        onClick={() => handleChangeActiveStatus()}
                    >
                        Yes
                    </Button>
                </Modal.Footer>
            </Modal>

        </div>
    );
};

export default Company;