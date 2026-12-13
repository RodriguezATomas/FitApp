// Rutas
export const PROGRESS_PATH = "/progress";
export const LOGS_SEGMENT = "logs";
export const EDIT_SEGMENT = "edit";
export const PROGRESS_PROTECTED_PATHS = [PROGRESS_PATH] as const;

// Filtros de la página (parámetros de búsqueda)
export const EXERCISE_QUERY_PARAM = "exerciseId";
export const METRIC_QUERY_PARAM = "metric";
export const RANGE_QUERY_PARAM = "range";
export const PAGE_QUERY_PARAM = "page";

export const PROGRESS_METRICS = ["topWeight", "volume", "repetitions"] as const;
export const DEFAULT_PROGRESS_METRIC = "topWeight";
export const PROGRESS_RANGE_DAYS = { "30d": 30, "90d": 90, "365d": 365, all: null } as const;
export const DEFAULT_PROGRESS_RANGE = "all";

// Registros (deben coincidir con las restricciones de la migración)
export const WEIGHT_UNITS = ["kg", "lb"] as const;
export const DEFAULT_WEIGHT_UNIT = "kg";
export const KILOGRAMS_PER_POUND = 0.45359237;
export const WEIGHT_MIN_EXCLUSIVE = 0;
export const WEIGHT_MAX = 2000;
export const WEIGHT_DECIMALS = 2;
export const SETS_MIN = 1;
export const SETS_MAX = 50;
export const REPETITIONS_MIN = 1;
export const REPETITIONS_MAX = 1000;
export const LOG_NOTES_MAX_LENGTH = 1000;
export const PERFORMED_ON_MIN = "2000-01-01";

// Consultas y listados
export const PROGRESS_MAX_LOGS = 1000;
export const HISTORY_PAGE_SIZE = 20;
export const PROGRESS_WRITE_RATE_LIMIT_SCOPE = "progress_write";

// Formato de valores
export const METRIC_MAX_FRACTION_DIGITS = 1;
export const TABLE_WEIGHT_MAX_FRACTION_DIGITS = 2;
export const AXIS_COMPACT_NOTATION_THRESHOLD = 10_000;

// Gráfico (píxeles)
export const CHART_DEFAULT_WIDTH = 640;
export const CHART_HEIGHT = 280;
export const CHART_MARGIN = { top: 28, right: 20, bottom: 36, left: 56 } as const;
export const CHART_Y_TICK_TARGET = 5;
export const CHART_X_TICK_TARGET = 5;
export const CHART_X_TICK_MIN_SPACING = 72;
export const CHART_MAX_MARKERS = 40;
export const CHART_MARKER_RADIUS = 4;
export const CHART_ACTIVE_MARKER_RADIUS = 6;
export const CHART_LABEL_OFFSET = 12;
export const CHART_LABEL_MIN_Y = 14;
export const CHART_Y_LABEL_GAP = 8;
export const CHART_X_LABEL_OFFSET = 22;
export const CHART_TOOLTIP_GAP = 14;
export const CHART_TOOLTIP_FLIP_THRESHOLD = 72;
export const CHART_TOOLTIP_EDGE_THRESHOLD = 96;
export const CHART_SINGLE_VALUE_PADDING_RATIO = 0.1;
