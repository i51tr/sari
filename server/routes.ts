import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";
import { InsertReading, InsertAlert } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- API Routes ---

  // Readings
  app.get(api.readings.latest.path, async (req, res) => {
    const reading = await storage.getLatestReading();
    if (!reading) return res.json(null);
    res.json(reading);
  });

  app.get(api.readings.history.path, async (req, res) => {
    const limit = Number(req.query.limit) || 50;
    const history = await storage.getReadingsHistory(limit);
    // Reverse to show oldest first in charts if needed, or handle in frontend
    res.json(history.reverse());
  });

  app.get(api.readings.stats.path, async (req, res) => {
     // Simple aggregated stats
     const history = await storage.getReadingsHistory(100);
     if (history.length === 0) {
         return res.json({ averagePower: 0, peakCurrent: 0, totalAlerts: 0 });
     }
     
     const totalPower = history.reduce((sum, r) => sum + r.power, 0);
     const maxCurrent = Math.max(...history.map(r => r.current));
     const alerts = await storage.getAlerts();
     
     res.json({
         averagePower: totalPower / history.length,
         peakCurrent: maxCurrent,
         totalAlerts: alerts.filter(a => !a.isRead).length
     });
  });


  // Alerts
  app.get(api.alerts.list.path, async (req, res) => {
    const alerts = await storage.getAlerts();
    res.json(alerts);
  });

  app.patch(api.alerts.markRead.path, async (req, res) => {
    const id = Number(req.params.id);
    const updated = await storage.markAlertAsRead(id);
    if (!updated) return res.status(404).json({ message: "Alert not found" });
    res.json(updated);
  });

  // Simulation
  app.get(api.simulation.status.path, async (req, res) => {
    const config = await storage.getSimulationConfig();
    res.json(config);
  });

  app.post(api.simulation.toggle.path, async (req, res) => {
    try {
        const input = api.simulation.toggle.input.parse(req.body);
        await storage.updateSimulationConfig(input);
        res.json({ message: "Simulation updated" });
    } catch (e) {
        res.status(400).json({ message: "Invalid input" });
    }
  });

  // --- SIMULATION LOOP ---
  // This mimics the "Sari" AI and Sensors Layer
  setInterval(async () => {
    const config = await storage.getSimulationConfig();
    if (!config.isRunning) return;

    // Base values (Normal)
    let current = 5 + Math.random() * 2; // 5-7 Amps
    let voltage = 220 + Math.random() * 5; // 220-225 Volts
    let leakage = Math.random() * 2; // 0-2 mA (Safe)
    let temperature = 35 + Math.random() * 5; // 35-40 C

    // Scenario Modifiers
    if (config.scenario === "LEAKAGE_FAULT") {
        leakage = 25 + Math.random() * 15; // 25-40 mA (Dangerous)
    } else if (config.scenario === "OVERLOAD") {
        current = 25 + Math.random() * 10; // 25-35 Amps
        temperature += 20; // Heat up
    } else if (config.scenario === "OVERHEATING") {
        temperature = 75 + Math.random() * 15; // 75-90 C
    }

    // Power Calc
    const power = current * voltage;

    // AI Logic (LSTM/Random Forest Simulation)
    let riskLevel: "SAFE" | "MODERATE" | "HIGH" | "CRITICAL" = "SAFE";
    
    // Rule-based classification (Mocking Random Forest)
    if (leakage > 30) {
        riskLevel = "CRITICAL";
        // Create Alert if one doesn't exist recently? (Simplified: just create one occasionally to avoid spam)
        if (Math.random() > 0.8) {
             await storage.createAlert({
                 type: "LEAKAGE",
                 message: `Critical Leakage Detected: ${leakage.toFixed(1)}mA`,
                 severity: "CRITICAL",
                 isRead: false
             });
        }
    } else if (current > 20) {
        riskLevel = "HIGH";
        if (Math.random() > 0.9) {
             await storage.createAlert({
                 type: "OVERLOAD",
                 message: `System Overload: ${current.toFixed(1)}A`,
                 severity: "HIGH",
                 isRead: false
             });
        }
    } else if (temperature > 60) {
        riskLevel = "MODERATE";
        if (Math.random() > 0.9) {
             await storage.createAlert({
                 type: "OVERHEATING",
                 message: `High Temperature: ${temperature.toFixed(1)}°C`,
                 severity: "MEDIUM",
                 isRead: false
             });
        }
    }

    // Store Reading
    await storage.addReading({
        current,
        voltage,
        leakageCurrent: leakage,
        temperature,
        power,
        riskLevel
    });

  }, 2000); // Run every 2 seconds

  return httpServer;
}
