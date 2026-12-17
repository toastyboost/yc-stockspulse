export type YdbType =
  // Числовые
  | 'Bool'
  | 'Int8' | 'Int16' | 'Int32' | 'Int64'
  | 'Uint8' | 'Uint16' | 'Uint32' | 'Uint64'
  | 'Float' | 'Double' | 'Decimal'
  | 'Interval'
  // Строковые и двоичные
  | 'String' | 'Bytes' | 'Utf8' | 'Text'
  | 'Json' | 'JsonDocument' | 'Yson' | 'Uuid'
  // Даты и время
  | 'Date' | 'Date32'
  | 'Datetime' | 'Datetime64'
  | 'Timestamp' | 'Timestamp64'
  // Серийные
  | 'Serial2' | 'Serial' | 'Serial4' | 'Serial8'
  // Обёртки
  | 'Optional' | 'List' | 'Tuple' | 'Dict' | 'Struct'