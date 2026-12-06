import { useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { raspberryPiService } from "@/lib/raspberryPiService";
import type { TuningData, SystemStatus, MotorState } from "@/lib/types";

const TUNING_QUERY_KEY = ["tuningData"];
const STATUS_QUERY_KEY = ["systemStatus"];
const MOTOR_QUERY_KEY = ["motorState"];

export function useTuningData() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribeTuning = raspberryPiService.onTuningData((data: TuningData) => {
      queryClient.setQueryData(TUNING_QUERY_KEY, data);
    });

    const unsubscribeStatus = raspberryPiService.onStatusChange((status: SystemStatus) => {
      queryClient.setQueryData(STATUS_QUERY_KEY, status);
    });

    const unsubscribeMotor = raspberryPiService.onMotorStateChange((state: MotorState) => {
      queryClient.setQueryData(MOTOR_QUERY_KEY, state);
    });

    return () => {
      unsubscribeTuning();
      unsubscribeStatus();
      unsubscribeMotor();
    };
  }, [queryClient]);

  const tuningData = queryClient.getQueryData<TuningData>(TUNING_QUERY_KEY);
  const systemStatus = queryClient.getQueryData<SystemStatus>(STATUS_QUERY_KEY);
  const motorState = queryClient.getQueryData<MotorState>(MOTOR_QUERY_KEY);

  const sendCommand = useCallback((command: string, payload?: any) => {
    raspberryPiService.sendCommand(command, payload);
  }, []);

  return {
    tuningData,
    systemStatus,
    motorState,
    sendCommand,
    isMock: raspberryPiService.isMock(),
  };
}

export function useConnection() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = raspberryPiService.onConnectionChange((state) => {
      queryClient.setQueryData(["connectionState"], state);
    });

    return () => {
      unsubscribe();
    };
  }, [queryClient]);

  const connectionState = queryClient.getQueryData<{ status: string; ipAddress: string; port: number; lastConnected?: string; autoReconnect: boolean }>(["connectionState"]);

  const connect = (ipAddress: string, port: number) => {
    raspberryPiService.connect(ipAddress, port);
  };

  const disconnect = () => {
    raspberryPiService.disconnect();
  };

  return {
    connectionState,
    connect,
    disconnect,
  };
}