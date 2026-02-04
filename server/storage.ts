import { db } from "./db";
import {
  readings,
  alerts,
  type Reading,
  type InsertReading,
  type Alert,
  type InsertAlert,
  type SimulationConfig
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Readings
  addReading(reading: InsertReading): Promise<Reading>;
  getLatestReading(): Promise<Reading | undefined>;
  getReadingsHistory(limit: number): Promise<Reading[]>;
  
  // Alerts
  createAlert(alert: InsertAlert): Promise<Alert>;
  getAlerts(): Promise<Alert[]>;
  markAlertAsRead(id: number): Promise<Alert | undefined>;
  
  // Simulation State (In-memory is fine for this)
  getSimulationConfig(): Promise<SimulationConfig>;
  updateSimulationConfig(config: Partial<SimulationConfig>): Promise<SimulationConfig>;
}

export class DatabaseStorage implements IStorage {
  // In-memory simulation state
  private simulationConfig: SimulationConfig = {
    isRunning: true,
    scenario: "NORMAL"
  };

  async addReading(reading: InsertReading): Promise<Reading> {
    const [newReading] = await db.insert(readings).values(reading).returning();
    return newReading;
  }

  async getLatestReading(): Promise<Reading | undefined> {
    const [reading] = await db
      .select()
      .from(readings)
      .orderBy(desc(readings.timestamp))
      .limit(1);
    return reading;
  }

  async getReadingsHistory(limit: number): Promise<Reading[]> {
    return await db
      .select()
      .from(readings)
      .orderBy(desc(readings.timestamp))
      .limit(limit);
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }

  async getAlerts(): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .orderBy(desc(alerts.timestamp));
  }

  async markAlertAsRead(id: number): Promise<Alert | undefined> {
    const [updated] = await db
      .update(alerts)
      .set({ isRead: true })
      .where(eq(alerts.id, id))
      .returning();
    return updated;
  }

  async getSimulationConfig(): Promise<SimulationConfig> {
    return this.simulationConfig;
  }

  async updateSimulationConfig(config: Partial<SimulationConfig>): Promise<SimulationConfig> {
    this.simulationConfig = { ...this.simulationConfig, ...config };
    return this.simulationConfig;
  }
}

export const storage = new DatabaseStorage();
