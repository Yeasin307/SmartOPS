import React, { useState, useEffect, useMemo, useRef } from "react";
import dayjs from "dayjs";
import MaterialReactTable from 'material-react-table';
// import { get } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";
import getTaskHistory from "../../assets/data/task/task-history.json";

const TaskHistory = ({ taskGuid }) => {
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

    // url
    // const url = `/api/Task/${taskGuid}/History?Start=${pagination.pageIndex * pagination.pageSize}&Size=${pagination.pageSize}${(globalFilter !== undefined && globalFilter !== '') ? `&GlobalFilter=${globalFilter.toLowerCase()}` : ''}${columnFilters.length > 0 ? `&Filters=${JSON.stringify(columnFilters)}` : ''}${sorting.length > 0 ? `&Sorting=${JSON.stringify(sorting)}` : ''}`;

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
                setHistories(getTaskHistory.data);
                setRowCount(getTaskHistory.totalRecords);
            }
            catch (error) {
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
        <>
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
        </>
    )
}

export default TaskHistory;
