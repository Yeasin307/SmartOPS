import React, { useState, useEffect, useMemo, useRef } from "react";
import { Modal } from "react-bootstrap";
import dayjs from "dayjs";
import MaterialReactTable from "material-react-table";
// import { get } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";
import getProjectHistory from "../../assets/data/project/project-history.json";

const ProjectHistory = ({
    showHist,
    setShowHist,
    project,
    historyFilterData
}) => {
    const { myPermissions } = useAuth();
    const windowWidth = useRef(window.innerWidth);
    const [histories, setHistories] = useState([]);

    // fetching state
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefetching, setIsRefetching] = useState(false);
    const [rowCount, setRowCount] = useState(0);

    // table state
    const [columnFilters, setColumnFilters] = useState([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [sorting, setSorting] = useState([]);
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });
    const [density, setDensity] = useState('compact');

    const params = {
        Start: pagination.pageIndex * pagination.pageSize,
        Size: pagination.pageSize,
    };

    if (globalFilter !== undefined && globalFilter !== '') {
        params.GlobalFilter = globalFilter.toLowerCase();
    }

    if (columnFilters.length > 0) {
        params.Filters = historyFilterData
            ? JSON.stringify([{ "id": "Action", "value": historyFilterData }, ...columnFilters])
            : JSON.stringify(columnFilters);
    } else if (historyFilterData) {
        params.Filters = JSON.stringify([{ "id": "Action", "value": historyFilterData }]);
    }

    if (sorting.length > 0) {
        params.Sorting = JSON.stringify(sorting);
    }

    // const queryString = new URLSearchParams(params).toString();

    // url
    // const url = `/api/Project/${project.guid}/History?${queryString}`;

    useEffect(() => {
        if (!histories.length) {
            setIsLoading(true);
        } else {
            setIsRefetching(true);
        }

        let timer;

        (async () => {
            try {
                // const res = await get(url);
                setHistories(getProjectHistory.data);
                setRowCount(getProjectHistory.totalRecords);
            } catch (error) {
                setIsError(true);
            }

            timer = setTimeout(() => {
                setIsError(false);
                setIsLoading(false);
                setIsRefetching(false);
            }, 1000);
        })();

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        columnFilters,
        globalFilter,
        pagination.pageIndex,
        pagination.pageSize,
        sorting
    ]);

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

            <Modal.Header closeButton>Project History : {project.communityName} {historyFilterData ? `For ${historyFilterData.replaceAll("_", " ").toUpperCase()}` : null}</Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                {myPermissions.some(i => i.name === "ReadTask") &&
                    <MaterialReactTable
                        columns={columns}
                        data={histories}
                        enableColumnOrdering
                        enablePinning
                        enableStickyHeader
                        enableStickyFooter
                        getRowId={(row) => row.guid}
                        enableColumnResizing
                        columnResizeMode="onChange"
                        defaultColumn={{
                            size: windowWidth.current < 1200 ? 80 : windowWidth.current < 1536 ? 100 : 120
                        }}
                        muiTablePaginationProps={{
                            rowsPerPageOptions: [5, 10, 20]
                        }}
                        initialState={{ showColumnFilters: false }}
                        enableFilters={historyFilterData ? false : true}
                        manualFiltering
                        manualPagination
                        manualSorting
                        muiToolbarAlertBannerProps={
                            isError ? {
                                color: 'error',
                                children: 'Error loading data...'
                            } : undefined
                        }
                        muiSearchTextFieldProps={{
                            placeholder: 'Search by Action, Message or Last Modified By',
                            sx: { minWidth: '400px' }
                        }}
                        onColumnFiltersChange={setColumnFilters}
                        onGlobalFilterChange={setGlobalFilter}
                        onPaginationChange={setPagination}
                        onSortingChange={setSorting}
                        onDensityChange={setDensity}
                        rowCount={rowCount}
                        state={{
                            columnFilters,
                            globalFilter,
                            isLoading,
                            pagination,
                            showAlertBanner: isError,
                            showProgressBars: isRefetching,
                            sorting,
                            density
                        }}
                    />}
            </Modal.Body>
        </Modal>
    );
};

export default ProjectHistory;