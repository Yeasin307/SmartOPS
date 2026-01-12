import { useState, useMemo } from 'react';
import { Modal } from 'react-bootstrap';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';

function ProjectCountDetails({
    modalOpen,
    setModalOpen,
    modalTitle,
    modalData
}) {
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [projectsPage, setProjectsPage] = useState(0);
    const [projectsRowsPerPage, setProjectsRowsPerPage] = useState(5);
    const [projectsFilterText, setProjectsFilterText] = useState("");

    useMemo(() => {
        const filteredProjects = modalData.filter((item) =>
            item.projectNumber?.toLowerCase().includes(projectsFilterText.toLowerCase()) ||
            item.communityName?.toLowerCase().includes(projectsFilterText.toLowerCase()) ||
            item.stage?.toLowerCase().includes(projectsFilterText.toLowerCase())
        );
        setFilteredProjects(filteredProjects);
    }, [modalData, projectsFilterText]);

    const handleChangeProjectsPage = (event, newPage) => {
        setProjectsPage(newPage);
    };

    const handleChangeProjectsRowsPerPage = (event) => {
        setProjectsRowsPerPage(+event.target.value);
        setProjectsPage(0);
    };

    return (
        <Modal
            size="lg"
            show={modalOpen}
            className="pt-5 pb-2"
            backdrop="static"
            style={{ zIndex: '1201' }}
            onHide={() => setModalOpen(false)}
        >
            <Modal.Header closeButton >
                <Modal.Title>{modalTitle}</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <div
                    className="input-group input-group-sm"
                    style={{ width: 250 }}
                >
                    <input
                        type="text"
                        className="form-control float-right"
                        placeholder="Search"
                        onChange={(e) => setProjectsFilterText(e.target.value)}
                    />
                </div>
                <TableContainer component={Paper} sx={{ marginTop: '12px' }}>
                    <Table aria-label="simple table">
                        <TableHead>
                            <TableRow sx={{ borderTop: 1, borderColor: 'rgb(224 224 224)' }}>
                                <TableCell sx={{ paddingY: '8px', fontWeight: 700 }}>Project Number</TableCell>
                                <TableCell sx={{ paddingY: '8px', fontWeight: 700 }}>Project Name</TableCell>
                                <TableCell sx={{ paddingY: '8px', fontWeight: 700 }}>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        {modalData?.length > 0 &&
                            <TableBody>
                                {filteredProjects?.slice(projectsPage * projectsRowsPerPage, projectsPage * projectsRowsPerPage + projectsRowsPerPage)?.map((row) => (
                                    <TableRow
                                        key={row.guid}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell
                                            component="th"
                                            scope="row"
                                            sx={{ paddingY: '8px' }}
                                        >
                                            {row.projectNumber}
                                        </TableCell>
                                        <TableCell sx={{ paddingY: '8px' }}>
                                            <a
                                                href={`/pm/project/${row.guid}/show`}
                                                target='_blank'
                                                rel="noreferrer"
                                            >
                                                {row.communityName}
                                            </a>
                                        </TableCell>
                                        <TableCell sx={{ paddingY: '8px' }}>
                                            {row.stage.replace("_", " ")}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>}
                    </Table>
                </TableContainer>
                {modalData?.length > 0 && <TablePagination
                    rowsPerPageOptions={[5, 10, 20]}
                    component="div"
                    count={filteredProjects.length}
                    rowsPerPage={projectsRowsPerPage}
                    page={projectsPage}
                    onPageChange={handleChangeProjectsPage}
                    onRowsPerPageChange={handleChangeProjectsRowsPerPage}
                />}
                {modalData?.length < 1 &&
                    <div className="text-center text-gray my-3">
                        <span className="h3">{':('}</span>
                        <p className="font-italic">This card has no projects.</p>
                        <hr />
                    </div>}
            </Modal.Body>
        </Modal>
    )
};

export default ProjectCountDetails;