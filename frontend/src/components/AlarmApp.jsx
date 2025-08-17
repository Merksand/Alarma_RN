import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { useToast } from '../hooks/use-toast';

const AlarmApp = () => {
  const [alarms, setAlarms] = useState([]);
  const [newAlarmTime, setNewAlarmTime] = useState('');
  const [newAlarmLabel, setNewAlarmLabel] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [alarmSound, setAlarmSound] = useState(null);
  const { toast } = useToast();

  // Cargar alarmas del localStorage al iniciar
  useEffect(() => {
    const savedAlarms = localStorage.getItem('alarms');
    if (savedAlarms) {
      setAlarms(JSON.parse(savedAlarms));
    }
  }, []);

  // Guardar alarmas en localStorage cuando cambien
  useEffect(() => {
    localStorage.setItem('alarms', JSON.stringify(alarms));
  }, [alarms]);

  // Actualizar tiempo actual cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Verificar alarmas activas cada minuto
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentTimeString = now.toTimeString().slice(0, 5);

      alarms.forEach(alarm => {
        if (alarm.isActive && alarm.time === currentTimeString) {
          triggerAlarm(alarm);
        }
      });
    };

    const interval = setInterval(checkAlarms, 1000);
    return () => clearInterval(interval);
  }, [alarms]);

  const triggerAlarm = (alarm) => {
    // Crear sonido de alarma básico
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.type = 'square';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 2);

    toast({
      title: "¡Alarma!",
      description: alarm.label || `Alarma de las ${alarm.time}`,
      duration: 5000,
    });

    // Desactivar la alarma después de sonar
    setAlarms(prev => 
      prev.map(a => 
        a.id === alarm.id ? { ...a, isActive: false } : a
      )
    );
  };

  const addAlarm = () => {
    if (!newAlarmTime) {
      toast({
        title: "Error",
        description: "Por favor selecciona una hora para la alarma",
        variant: "destructive",
      });
      return;
    }

    const newAlarm = {
      id: Date.now(),
      time: newAlarmTime,
      label: newAlarmLabel || 'Alarma',
      isActive: true,
      createdAt: new Date().toISOString()
    };

    setAlarms(prev => [...prev, newAlarm]);
    setNewAlarmTime('');
    setNewAlarmLabel('');
    setIsDialogOpen(false);

    toast({
      title: "Alarma creada",
      description: `Alarma configurada para las ${newAlarmTime}`,
    });
  };

  const toggleAlarm = (id) => {
    setAlarms(prev => 
      prev.map(alarm => 
        alarm.id === id ? { ...alarm, isActive: !alarm.isActive } : alarm
      )
    );
  };

  const deleteAlarm = (id) => {
    setAlarms(prev => prev.filter(alarm => alarm.id !== id));
    toast({
      title: "Alarma eliminada",
      description: "La alarma ha sido eliminada correctamente",
    });
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Clock className="h-10 w-10 text-orange-600" />
            <h1 className="text-4xl font-bold text-gray-800">Mis Alarmas</h1>
          </div>
          <p className="text-gray-600">Administra tus alarmas de forma sencilla</p>
          
          {/* Reloj actual */}
          <div className="mt-6 p-4 bg-white/70 backdrop-blur-sm rounded-2xl inline-block shadow-lg">
            <div className="text-3xl font-mono font-bold text-gray-800">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="text-sm text-gray-600">
              {currentTime.toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>

        {/* Botón Agregar Alarma */}
        <div className="text-center mb-8">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
                <Plus className="mr-2 h-5 w-5" />
                Nueva Alarma
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-center">Crear Nueva Alarma</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="time">Hora</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newAlarmTime}
                    onChange={(e) => setNewAlarmTime(e.target.value)}
                    className="text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="label">Etiqueta (opcional)</Label>
                  <Input
                    id="label"
                    type="text"
                    placeholder="Ej: Despertar, Reunión, etc."
                    value={newAlarmLabel}
                    onChange={(e) => setNewAlarmLabel(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={addAlarm} 
                  className="w-full bg-orange-600 hover:bg-orange-700"
                >
                  Crear Alarma
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Lista de Alarmas */}
        <div className="max-w-2xl mx-auto">
          {alarms.length === 0 ? (
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="text-center py-12">
                <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No tienes alarmas configuradas</p>
                <p className="text-gray-500 text-sm mt-2">Haz clic en "Nueva Alarma" para empezar</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {alarms.map((alarm) => (
                <Card key={alarm.id} className="bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-800">
                            {formatTime(alarm.time)}
                          </div>
                          <div className="text-sm text-gray-600">
                            {alarm.label}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          {alarm.isActive ? (
                            <Volume2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <VolumeX className="h-4 w-4 text-gray-400" />
                          )}
                          <Switch
                            checked={alarm.isActive}
                            onCheckedChange={() => toggleAlarm(alarm.id)}
                          />
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteAlarm(alarm.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Las alarmas se guardan localmente en tu navegador</p>
        </div>
      </div>
    </div>
  );
};

export default AlarmApp;