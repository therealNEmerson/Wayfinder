declare const idBrand: unique symbol;

export type BrandedId<Entity extends string> = string & {
  readonly [idBrand]: Entity;
};

export type CampusId = BrandedId<'CampusId'>;
export type BuildingId = BrandedId<'BuildingId'>;
export type FloorId = BrandedId<'FloorId'>;
export type LocationId = BrandedId<'LocationId'>;
export type MapFeatureId = BrandedId<'MapFeatureId'>;
export type RoutingNodeId = BrandedId<'RoutingNodeId'>;
export type RoutingEdgeId = BrandedId<'RoutingEdgeId'>;

export const MAP_SCHEMA_VERSION = 1 as const;
export type MapSchemaVersion = typeof MAP_SCHEMA_VERSION;

export type EntityStatus = 'active' | 'inactive';

export interface FloorCoordinateSystem {
  readonly unit: 'feet';
  readonly origin: 'top_left';
  readonly xAxis: 'right';
  readonly yAxis: 'down';
}

export interface FloorCoordinate {
  readonly x: number;
  readonly y: number;
}

export interface Campus {
  readonly id: CampusId;
  readonly name: string;
  readonly status: EntityStatus;
}

export interface Building {
  readonly id: BuildingId;
  readonly campusId: CampusId;
  readonly name: string;
  readonly status: EntityStatus;
}

export interface Floor {
  readonly id: FloorId;
  readonly buildingId: BuildingId;
  readonly name: string;
  readonly status: EntityStatus;
  readonly widthFeet: number;
  readonly heightFeet: number;
}

export type LocationKind =
  | 'room'
  | 'restroom'
  | 'entrance'
  | 'lobby'
  | 'worship_space'
  | 'landmark'
  | 'other';

export interface Location {
  readonly id: LocationId;
  readonly floorId: FloorId;
  readonly routingNodeId: RoutingNodeId;
  readonly name: string;
  readonly kind: LocationKind;
  readonly status: EntityStatus;
}

export interface PointGeometry {
  readonly type: 'point';
  readonly coordinates: FloorCoordinate;
}

export interface PolylineGeometry {
  readonly type: 'polyline';
  readonly coordinates: readonly FloorCoordinate[];
}

export interface PolygonGeometry {
  readonly type: 'polygon';
  readonly coordinates: readonly FloorCoordinate[];
}

export type MapGeometry =
  | PointGeometry
  | PolylineGeometry
  | PolygonGeometry;

export interface MapFeature {
  readonly id: MapFeatureId;
  readonly floorId: FloorId;
  readonly locationId?: LocationId;
  readonly label?: string;
  readonly geometry: MapGeometry;
}

export interface RoutingNode {
  readonly id: RoutingNodeId;
  readonly floorId: FloorId;
  readonly coordinates: FloorCoordinate;
}

export type AccessibilityStatus =
  | 'accessible'
  | 'inaccessible'
  | 'unknown';

export type ConnectorKind =
  | 'stairs'
  | 'elevator'
  | 'ramp'
  | 'outdoor_path';

interface RoutingEdgeBase {
  readonly id: RoutingEdgeId;
  readonly fromNodeId: RoutingNodeId;
  readonly toNodeId: RoutingNodeId;
  readonly accessibility: AccessibilityStatus;
}

export interface WalkwayRoutingEdge extends RoutingEdgeBase {
  readonly kind: 'walkway';
}

export interface ConnectorRoutingEdge extends RoutingEdgeBase {
  readonly kind: 'connector';
  readonly connectorKind: ConnectorKind;
}

export type RoutingEdge = WalkwayRoutingEdge | ConnectorRoutingEdge;

export interface CampusMapData {
  readonly schemaVersion: MapSchemaVersion;
  readonly coordinateSystem: FloorCoordinateSystem;
  readonly campuses: readonly Campus[];
  readonly buildings: readonly Building[];
  readonly floors: readonly Floor[];
  readonly locations: readonly Location[];
  readonly features: readonly MapFeature[];
  readonly routingNodes: readonly RoutingNode[];
  readonly routingEdges: readonly RoutingEdge[];
}
