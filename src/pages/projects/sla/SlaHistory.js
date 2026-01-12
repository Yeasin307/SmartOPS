import React, { useState, useEffect, useMemo, useRef } from "react";
import { Modal } from "react-bootstrap";
import dayjs from "dayjs";
import MaterialReactTable from 'material-react-table';
// import { get } from '../../../utils/httpHelper';
import useAuth from "../../../hooks/useAuth";
import getProjectSlaHistory from "../../../assets/data/project/project-sla-history.json";

const SlaHistory = ({ showHist, setShowHist, sla }) => {
    const { myPermissions } = useAuth();
    const windowWidth = useRef(window.innerWidth);
    const [histories, setHistories] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setIsLoading(true);
            // const res = await get(`/api/Sla/${sla.guid}/History`);
            setHistories(getProjectSlaHistory.data);
            setIsLoading(false)
        })();
    }, [sla]);

    const columns = useMemo(
        () => [
            {
                accessorKey: 'action',
                id: 'Action',
                header: "Action",
                muiTableBodyCellProps: {
                    sx: {
                        whiteSpace: 'initial'
                    }
                }
            },
            {
                accessorKey: 'message',
                id: 'Message',
                header: "Message",
                muiTableBodyCellProps: {
                    sx: {
                        whiteSpace: 'initial'
                    }
                }
            },
            {
                accessorKey: 'updatedAt',
                id: 'UpdatedAt',
                header: "Last Modified At",
                enableSorting: false,
                enableGlobalFilter: false,
                Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY hh:mm:ss A'))
            },
            {
                accessorKey: 'updatedByUser.name',
                id: 'UpdatedByUser',
                header: "Last Modified By"
            }
        ], []);

    return (
        <Modal
            show={showHist}
            className="pt-5 pb-2"
            style={{ zIndex: '1201' }}
            size="xl"
            backdrop="static"
            onHide={() => setShowHist(false)}
        >

            <Modal.Header closeButton>SLA History : {sla.termName}</Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                {myPermissions.some(i => i.name === "ReadSla") &&
                    <MaterialReactTable
                        columns={columns}
                        data={histories ?? []}
                        enableColumnFilterModes
                        enableColumnOrdering
                        enablePinning
                        enableStickyHeader
                        enableStickyFooter
                        getRowId={(row) => row.guid}
                        muiTableContainerProps={{ sx: { maxHeight: '400px' } }}
                        enableColumnResizing
                        columnResizeMode="onChange"
                        defaultColumn={{
                            size: windowWidth.current < 1200 ? 80 : windowWidth.current < 1536 ? 100 : 120
                        }}
                        muiTablePaginationProps={{
                            rowsPerPageOptions: [5, 10, 20]
                        }}
                        initialState={{
                            showColumnFilters: false,
                            pagination: { pageSize: 5, pageIndex: 0 }
                        }}
                        muiSearchTextFieldProps={{
                            placeholder: 'Search by Action, Message or Last Modified By',
                            sx: { minWidth: '400px' }
                        }}
                        state={{ isLoading }}
                    />}
            </Modal.Body>
        </Modal>
    )
};

export default SlaHistory;