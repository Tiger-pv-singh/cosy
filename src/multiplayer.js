import mqtt from 'mqtt';
import * as THREE from 'three';
import { createAvatar, DEFAULT_APPEARANCE } from './avatar.js';
import { createCar } from './car.js';

const BROKER_URLS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];
const TOPIC_PREFIX = 'meadowsnap/v1/room/';
const SEND_INTERVAL_MS = 90; // ~11 Hz
const PEER_TIMEOUT_MS = 14000;

function r2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function compactState(s) {
  if (!s) return s;
  return {
    b: s.biomeId,
    x: r2(s.x),
    y: r2(s.y),
    z: r2(s.z),
    yw: r2(s.yaw),
    m: s.moving ? 1 : 0,
    sp: s.sprinting ? 1 : 0,
    sn: s.sneaking ? 1 : 0,
    dr: s.driving ? 1 : 0,
    cx: r2(s.carX),
    cy: r2(s.carY),
    cz: r2(s.carZ),
    cyw: r2(s.carYaw),
    cl: s.carLights ? 1 : 0,
    da: s.droneActive ? 1 : 0,
    dx: r2(s.droneX),
    dy: r2(s.droneY),
    dz: r2(s.droneZ),
    dyw: r2(s.droneYaw),
  };
}

function expandState(c) {
  if (!c) return c;
  if ('x' in c && 'biomeId' in c) return c;
  return {
    biomeId: c.b || 'valley',
    x: c.x || 0,
    y: c.y || 0,
    z: c.z || 0,
    yaw: c.yw || 0,
    moving: !!c.m,
    sprinting: !!c.sp,
    sneaking: !!c.sn,
    driving: !!c.dr,
    carX: c.cx || 0,
    carY: c.cy || 0,
    carZ: c.cz || 0,
    carYaw: c.cyw || 0,
    carLights: !!c.cl,
    droneActive: !!c.da,
    droneX: c.dx || 0,
    droneY: c.dy || 0,
    droneZ: c.dz || 0,
    droneYaw: c.dyw || 0,
  };
}

const _tmpPos = new THREE.Vector3();
const _tmpCarPos = new THREE.Vector3();
const _tmpDronePos = new THREE.Vector3();
const _tmpSeat = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function makeNameTagSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const drawTag = (label) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(18, 28, 22, 0.78)';
    ctx.beginPath();
    ctx.roundRect(16, 10, 288, 44, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 238, 220, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#f5f2e9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(label || 'Ranger').slice(0, 18), 160, 33);
  };

  drawTag(text);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.75, 0.35, 1);
  sprite.position.set(0, 2.25, 0);
  return {
    sprite,
    setText(nextText) {
      drawTag(nextText);
      tex.needsUpdate = true;
    },
    dispose() {
      tex.dispose();
      mat.dispose();
    },
  };
}

function createRemoteDroneMesh() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x262a31, roughness: 0.35, metalness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xe86c2f, roughness: 0.3 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x99a3b0, roughness: 0.25, transparent: true, opacity: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.36), bodyMat);
  group.add(body);
  const topAccent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.22), accentMat);
  topAccent.position.y = 0.05;
  group.add(topAccent);

  const rotors = [];
  for (const [ax, az] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.32), bodyMat);
    arm.position.set(ax * 0.5, 0, az * 0.5);
    arm.rotation.y = Math.atan2(ax, az);
    group.add(arm);

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 10), rotorMat);
    rotor.position.set(ax, 0.04, az);
    group.add(rotor);
    rotors.push(rotor);
  }

  return {
    group,
    rotors,
    dispose() {
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    },
  };
}

export function createMultiplayer({
  scene,
  worldRefGetter,
  onStatusChange,
  onPlayersChange,
  onWorldSync,
  onFeedEvent,
}) {
  let client = null;
  let role = 'offline'; // 'offline' | 'host' | 'client'
  let roomCode = '';
  let myPeerId = '';
  let hostId = '';
  let localName = 'Ranger';
  let localMeta = {
    appearance: { ...DEFAULT_APPEARANCE },
    gear: null,
    vehicleId: 'ranger',
    vehicleColor: '#3f5e45',
  };
  let localWorldMeta = {
    biomeId: 'valley',
    timeIndex: 1,
    weatherIndex: 0,
  };

  let connectTimeout = null;
  let helloRetryTimer = null;
  let heartbeatTimer = null;
  let lastSendAt = 0;
  let hostLatestState = null;
  let lastHostSeenAt = 0;
  let clientJoined = false;

  const remotePlayers = new Map();

  function toHostTopic(code = roomCode) {
    return `${TOPIC_PREFIX}${code}/to-host`;
  }
  function fromHostTopic(code = roomCode) {
    return `${TOPIC_PREFIX}${code}/from-host`;
  }

  function emitStatus(state, message = '') {
    onStatusChange?.({ role, roomCode, state, message });
  }

  function emitRoster() {
    const list = [];
    if (role !== 'offline') {
      list.push({
        id: myPeerId || 'self',
        name: localName,
        isSelf: true,
        isHost: role === 'host',
        biomeId: localWorldMeta.biomeId,
      });
      for (const [id, entry] of remotePlayers) {
        list.push({
          id,
          name: entry.name,
          isSelf: false,
          isHost: role === 'client' && id === hostId,
          biomeId: entry.state.biomeId || 'valley',
        });
      }
    }
    onPlayersChange?.(list);
  }

  function createRemoteEntry(id, meta = {}) {
    if (remotePlayers.has(id)) return remotePlayers.get(id);

    const avatar = createAvatar(meta.appearance || DEFAULT_APPEARANCE);
    if (meta.gear) avatar.setCameraRig(meta.gear);
    avatar.group.visible = false;
    scene.add(avatar.group);

    const tag = makeNameTagSprite(meta.name || 'Ranger');
    avatar.group.add(tag.sprite);

    const car = createCar(scene, worldRefGetter());
    car.setVehicle(meta.vehicleId || 'ranger');
    car.setVehicleColor(meta.vehicleColor || '#3f5e45');
    car.carGroup.visible = false;
    // Remove extra SpotLights/shadow casters on remote cars so WebGL stays 60 FPS
    const toRemove = [];
    car.carGroup.traverse((obj) => {
      if (obj.isSpotLight || obj.isPointLight) toRemove.push(obj);
      if (obj.isMesh) obj.castShadow = false;
    });
    for (const l of toRemove) l.parent?.remove(l);

    const drone = createRemoteDroneMesh();
    drone.group.visible = false;
    scene.add(drone.group);

    const entry = {
      id,
      name: meta.name || 'Ranger',
      lastSeen: Date.now(),
      appearance: meta.appearance || { ...DEFAULT_APPEARANCE },
      gear: meta.gear || null,
      vehicleId: meta.vehicleId || 'ranger',
      vehicleColor: meta.vehicleColor || '#3f5e45',
      avatar,
      tag,
      car,
      drone,
      hasTarget: false,
      state: {
        biomeId: 'valley',
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        moving: false,
        sprinting: false,
        sneaking: false,
        driving: false,
        carX: 0,
        carY: 0,
        carZ: 0,
        carYaw: 0,
        carLights: false,
        droneActive: false,
        droneX: 0,
        droneY: 0,
        droneZ: 0,
        droneYaw: 0,
      },
      renderPos: new THREE.Vector3(),
      renderYaw: 0,
      renderCarPos: new THREE.Vector3(),
      renderCarYaw: 0,
      renderDronePos: new THREE.Vector3(),
      renderDroneYaw: 0,
    };

    remotePlayers.set(id, entry);
    return entry;
  }

  function removeRemoteEntry(id) {
    const entry = remotePlayers.get(id);
    if (!entry) return;
    scene.remove(entry.avatar.group);
    scene.remove(entry.car.carGroup);
    scene.remove(entry.drone.group);
    entry.tag.dispose();
    entry.avatar.dispose();
    entry.drone.dispose();
    entry.car.carGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    remotePlayers.delete(id);
  }

  function applyRemoteLook(entry, meta) {
    if (!entry || !meta) return;
    if (meta.name && meta.name !== entry.name) {
      entry.name = meta.name;
      entry.tag.setText(meta.name);
    }
    if (meta.appearance) {
      entry.appearance = meta.appearance;
      entry.avatar.applyAppearance(meta.appearance);
    }
    if (meta.gear) {
      entry.gear = meta.gear;
      entry.avatar.setCameraRig(meta.gear);
    }
    if (meta.vehicleId) {
      entry.vehicleId = meta.vehicleId;
      entry.car.setVehicle(meta.vehicleId);
    }
    if (meta.vehicleColor) {
      entry.vehicleColor = meta.vehicleColor;
      entry.car.setVehicleColor(meta.vehicleColor);
    }
  }

  function applyRemoteState(entry, st) {
    if (!entry || !st) return;
    Object.assign(entry.state, st);
    if (!entry.hasTarget) {
      entry.hasTarget = true;
      entry.renderPos.set(st.x || 0, st.y || 0, st.z || 0);
      entry.renderYaw = st.yaw || 0;
      entry.renderCarPos.set(st.carX || 0, st.carY || 0, st.carZ || 0);
      entry.renderCarYaw = st.carYaw || 0;
      entry.renderDronePos.set(st.droneX || 0, st.droneY || 0, st.droneZ || 0);
      entry.renderDroneYaw = st.droneYaw || 0;
    }
  }

  function publishJson(topic, obj) {
    if (!client || !client.connected) return;
    try {
      client.publish(topic, JSON.stringify(obj), { qos: 0 });
    } catch {}
  }

  function cleanupRelay(sendBye = false) {
    clearTimeout(connectTimeout);
    connectTimeout = null;
    clearInterval(helloRetryTimer);
    helloRetryTimer = null;
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;

    if (sendBye && client?.connected && roomCode) {
      if (role === 'host') {
        publishJson(fromHostTopic(), { type: 'host-closed' });
      } else if (role === 'client') {
        publishJson(toHostTopic(), { type: 'bye', from: myPeerId, name: localName });
      }
    }

    if (client) {
      try { client.end(true); } catch {}
      client = null;
    }
    for (const id of [...remotePlayers.keys()]) {
      removeRemoteEntry(id);
    }
    role = 'offline';
    roomCode = '';
    myPeerId = '';
    hostId = '';
    hostLatestState = null;
    clientJoined = false;
    emitRoster();
  }

  function buildHostSnapshotPlayers(includeMeta = false) {
    const players = [
      {
        id: myPeerId,
        name: localName,
        ...(includeMeta ? { meta: localMeta } : {}),
        state: compactState(hostLatestState || {
          biomeId: localWorldMeta.biomeId,
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
        }),
      },
    ];
    for (const [id, entry] of remotePlayers) {
      players.push({
        id,
        name: entry.name,
        ...(includeMeta
          ? {
              meta: {
                appearance: entry.appearance,
                gear: entry.gear,
                vehicleId: entry.vehicleId,
                vehicleColor: entry.vehicleColor,
              },
            }
          : {}),
        state: compactState(entry.state),
      });
    }
    return players;
  }

  function handleHostMessage(data) {
    const senderId = data?.from;
    if (!senderId || senderId === myPeerId) return;

    if (data.type === 'hello') {
      const isNew = !remotePlayers.has(senderId);
      const entry = createRemoteEntry(senderId, data);
      entry.lastSeen = Date.now();
      applyRemoteLook(entry, data);
      emitRoster();
      if (isNew) {
        onFeedEvent?.({ kind: 'system', text: `${entry.name} joined the room` });
      }
      publishJson(fromHostTopic(), {
        type: 'welcome',
        targetId: senderId,
        hostId: myPeerId,
        biomeId: localWorldMeta.biomeId,
        timeIndex: localWorldMeta.timeIndex,
        weatherIndex: localWorldMeta.weatherIndex,
        players: buildHostSnapshotPlayers(true),
      });
    } else if (data.type === 'state') {
      const entry = remotePlayers.get(senderId);
      if (entry) {
        entry.lastSeen = Date.now();
        applyRemoteState(entry, expandState(data.state));
      }
    } else if (data.type === 'look') {
      const entry = remotePlayers.get(senderId);
      if (entry) {
        entry.lastSeen = Date.now();
        applyRemoteLook(entry, data);
        emitRoster();
        publishJson(fromHostTopic(), {
          type: 'welcome',
          hostId: myPeerId,
          biomeId: localWorldMeta.biomeId,
          timeIndex: localWorldMeta.timeIndex,
          weatherIndex: localWorldMeta.weatherIndex,
          players: buildHostSnapshotPlayers(true),
        });
      }
    } else if (data.type === 'photo') {
      const entry = remotePlayers.get(senderId);
      const who = entry?.name || 'Ranger';
      onFeedEvent?.({ kind: 'photo', name: who, ...data });
      publishJson(fromHostTopic(), {
        type: 'photo',
        from: senderId,
        name: who,
        speciesName: data.speciesName,
        stars: data.stars,
        payout: data.payout,
        isNew: data.isNew,
      });
    } else if (data.type === 'chat') {
      const entry = remotePlayers.get(senderId);
      const who = entry?.name || 'Ranger';
      const text = String(data.text || '').trim().slice(0, 140);
      if (!text) return;
      onFeedEvent?.({ kind: 'chat', name: who, text });
      publishJson(fromHostTopic(), { type: 'chat', from: senderId, name: who, text });
    } else if (data.type === 'bye') {
      const entry = remotePlayers.get(senderId);
      const leftName = entry?.name || data.name || 'A ranger';
      removeRemoteEntry(senderId);
      emitRoster();
      onFeedEvent?.({ kind: 'system', text: `${leftName} left the room` });
      publishJson(fromHostTopic(), { type: 'peer-left', peerId: senderId, name: leftName });
    }
  }

  function handleClientMessage(data) {
    if (!data || typeof data !== 'object') return;
    lastHostSeenAt = Date.now();

    if (data.type === 'welcome' || data.type === 'snapshot') {
      if (data.hostId) hostId = data.hostId;
      if (!clientJoined) {
        clientJoined = true;
        clearTimeout(connectTimeout);
        connectTimeout = null;
        clearInterval(helloRetryTimer);
        helloRetryTimer = null;
        emitStatus('connected', `Connected to room ${roomCode}`);
        onFeedEvent?.({ kind: 'system', text: `Joined room ${roomCode}` });
      }
      if (
        data.biomeId !== localWorldMeta.biomeId ||
        data.timeIndex !== localWorldMeta.timeIndex ||
        data.weatherIndex !== localWorldMeta.weatherIndex
      ) {
        onWorldSync?.({
          biomeId: data.biomeId,
          timeIndex: data.timeIndex,
          weatherIndex: data.weatherIndex,
        });
      }
      if (Array.isArray(data.players)) {
        const seen = new Set();
        for (const p of data.players) {
          if (!p.id || p.id === myPeerId) continue;
          seen.add(p.id);
          const isNewPeer = !remotePlayers.has(p.id);
          const entry = createRemoteEntry(p.id, { name: p.name, ...(p.meta || {}) });
          if (isNewPeer || p.meta) applyRemoteLook(entry, { name: p.name, ...(p.meta || {}) });
          if (p.state) applyRemoteState(entry, expandState(p.state));
        }
        for (const id of [...remotePlayers.keys()]) {
          if (!seen.has(id)) removeRemoteEntry(id);
        }
        emitRoster();
      }
    } else if (data.type === 'photo') {
      if (data.from === myPeerId) return;
      onFeedEvent?.({ kind: 'photo', ...data });
    } else if (data.type === 'chat') {
      if (data.from === myPeerId) return;
      onFeedEvent?.({ kind: 'chat', name: data.name, text: data.text });
    } else if (data.type === 'peer-left') {
      if (data.peerId && data.peerId !== myPeerId) {
        removeRemoteEntry(data.peerId);
        onFeedEvent?.({ kind: 'system', text: `${data.name || 'A ranger'} left the room` });
        emitRoster();
      }
    } else if (data.type === 'host-closed') {
      emitStatus('error', `Host closed room ${roomCode}`);
      onFeedEvent?.({ kind: 'system', text: 'Host closed the room' });
      cleanupRelay(false);
    }
  }

  function connectMqttBroker(brokerIdx, onReady, onFail) {
    if (brokerIdx >= BROKER_URLS.length) {
      onFail('Could not reach relay server');
      return;
    }
    const url = BROKER_URLS[brokerIdx];
    const cid = `ms_${Math.random().toString(36).slice(2, 10)}`;
    const c = mqtt.connect(url, {
      clientId: cid,
      clean: true,
      connectTimeout: 7000,
      reconnectPeriod: 3000,
      keepalive: 20,
    });
    client = c;

    let settled = false;
    const fallbackTimer = setTimeout(() => {
      if (!settled && client === c) {
        settled = true;
        try { c.end(true); } catch {}
        connectMqttBroker(brokerIdx + 1, onReady, onFail);
      }
    }, 6500);

    c.on('connect', () => {
      if (client !== c) return;
      if (!settled) {
        settled = true;
        clearTimeout(fallbackTimer);
        onReady(c);
      }
    });

    c.on('error', () => {
      if (client !== c) return;
      if (!settled) {
        settled = true;
        clearTimeout(fallbackTimer);
        try { c.end(true); } catch {}
        connectMqttBroker(brokerIdx + 1, onReady, onFail);
      }
    });

    c.on('message', (topic, payload) => {
      if (client !== c) return;
      let data = null;
      try {
        data = JSON.parse(payload.toString());
      } catch {
        return;
      }
      if (role === 'host' && topic === toHostTopic()) {
        handleHostMessage(data);
      } else if (role === 'client' && topic === fromHostTopic()) {
        handleClientMessage(data);
      }
    });
  }

  function hostRoom() {
    cleanupRelay(true);
    const code = String(Math.floor(1000 + Math.random() * 9000));
    role = 'host';
    roomCode = code;
    myPeerId = `host_${Math.random().toString(36).slice(2, 9)}`;
    hostId = myPeerId;
    emitStatus('connecting', `Opening room ${code}…`);

    connectMqttBroker(
      0,
      (c) => {
        c.subscribe(toHostTopic(code), { qos: 0 }, (err) => {
          if (err) {
            emitStatus('error', 'Failed to subscribe to room');
            cleanupRelay(false);
            return;
          }
          emitStatus('hosting', `Room ${code} is live`);
          emitRoster();
          onFeedEvent?.({ kind: 'system', text: `Hosting room ${code}` });

          // Periodic snapshot heartbeat even while host is in menus
          heartbeatTimer = setInterval(() => {
            if (role !== 'host' || !client?.connected) return;
            const now = Date.now();
            let removed = false;
            for (const [id, entry] of remotePlayers) {
              if (now - entry.lastSeen > PEER_TIMEOUT_MS) {
                const leftName = entry.name;
                removeRemoteEntry(id);
                removed = true;
                onFeedEvent?.({ kind: 'system', text: `${leftName} disconnected` });
                publishJson(fromHostTopic(), { type: 'peer-left', peerId: id, name: leftName });
              }
            }
            if (removed) emitRoster();

            publishJson(fromHostTopic(), {
              type: 'snapshot',
              hostId: myPeerId,
              biomeId: localWorldMeta.biomeId,
              timeIndex: localWorldMeta.timeIndex,
              weatherIndex: localWorldMeta.weatherIndex,
              players: buildHostSnapshotPlayers(),
            });
          }, 1200);
        });
      },
      (errMsg) => {
        emitStatus('error', errMsg);
        cleanupRelay(false);
      }
    );
  }

  function joinRoom(rawCode) {
    const code = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) {
      emitStatus('error', 'Enter a valid 4-digit code');
      return false;
    }

    cleanupRelay(true);
    role = 'client';
    roomCode = code;
    myPeerId = `guest_${Math.random().toString(36).slice(2, 9)}`;
    clientJoined = false;
    lastHostSeenAt = Date.now();
    emitStatus('connecting', `Joining room ${code}…`);

    connectTimeout = setTimeout(() => {
      if (role === 'client' && !clientJoined) {
        emitStatus('error', `Room ${code} not found or host is offline`);
        cleanupRelay(false);
      }
    }, 15000);

    connectMqttBroker(
      0,
      (c) => {
        c.subscribe(fromHostTopic(code), { qos: 0 }, (err) => {
          if (err) {
            emitStatus('error', 'Could not join room');
            cleanupRelay(false);
            return;
          }
          const sendHello = () => {
            publishJson(toHostTopic(code), {
              type: 'hello',
              from: myPeerId,
              name: localName,
              ...localMeta,
            });
          };
          sendHello();
          helloRetryTimer = setInterval(() => {
            if (!clientJoined && role === 'client') sendHello();
          }, 1500);
        });
      },
      (errMsg) => {
        emitStatus('error', errMsg);
        cleanupRelay(false);
      }
    );

    return true;
  }

  function leaveRoom() {
    if (role === 'offline') return;
    cleanupRelay(true);
    emitStatus('offline', 'Offline (Solo)');
    onFeedEvent?.({ kind: 'system', text: 'Left online room' });
  }

  function setLocalIdentity({ name, appearance, gear, vehicleId, vehicleColor }) {
    if (name) localName = String(name).trim().slice(0, 18) || 'Ranger';
    if (appearance) localMeta.appearance = appearance;
    if (gear) localMeta.gear = gear;
    if (vehicleId) localMeta.vehicleId = vehicleId;
    if (vehicleColor) localMeta.vehicleColor = vehicleColor;

    if (role === 'client' && client?.connected) {
      publishJson(toHostTopic(), { type: 'look', from: myPeerId, name: localName, ...localMeta });
    } else if (role === 'host') {
      emitRoster();
      publishJson(fromHostTopic(), {
        type: 'welcome',
        hostId: myPeerId,
        biomeId: localWorldMeta.biomeId,
        timeIndex: localWorldMeta.timeIndex,
        weatherIndex: localWorldMeta.weatherIndex,
        players: buildHostSnapshotPlayers(true),
      });
    }
  }

  function setLocalWorldMeta({ biomeId, timeIndex, weatherIndex }) {
    if (biomeId !== undefined) localWorldMeta.biomeId = biomeId;
    if (timeIndex !== undefined) localWorldMeta.timeIndex = timeIndex;
    if (weatherIndex !== undefined) localWorldMeta.weatherIndex = weatherIndex;
  }

  function sendChat(text) {
    const clean = String(text || '').trim().slice(0, 140);
    if (!clean || role === 'offline') return;
    onFeedEvent?.({ kind: 'chat', name: localName, text: clean });
    if (role === 'host') {
      publishJson(fromHostTopic(), { type: 'chat', from: myPeerId, name: localName, text: clean });
    } else {
      publishJson(toHostTopic(), { type: 'chat', from: myPeerId, text: clean });
    }
  }

  function broadcastPhoto(photoInfo) {
    if (role === 'offline' || !photoInfo) return;
    if (role === 'host') {
      publishJson(fromHostTopic(), { type: 'photo', from: myPeerId, name: localName, ...photoInfo });
    } else {
      publishJson(toHostTopic(), { type: 'photo', from: myPeerId, ...photoInfo });
    }
  }

  function update(dt, elapsed, localState) {
    if (role === 'offline') return;

    const now = performance.now();
    hostLatestState = localState;

    if (role === 'client' && clientJoined && Date.now() - lastHostSeenAt > PEER_TIMEOUT_MS) {
      emitStatus('error', `Lost connection to room ${roomCode}`);
      onFeedEvent?.({ kind: 'system', text: 'Host timed out' });
      cleanupRelay(false);
      return;
    }

    if (now - lastSendAt >= SEND_INTERVAL_MS) {
      lastSendAt = now;
      if (role === 'host') {
        publishJson(fromHostTopic(), {
          type: 'snapshot',
          hostId: myPeerId,
          biomeId: localWorldMeta.biomeId,
          timeIndex: localWorldMeta.timeIndex,
          weatherIndex: localWorldMeta.weatherIndex,
          players: buildHostSnapshotPlayers(),
        });
      } else if (role === 'client' && clientJoined) {
        publishJson(toHostTopic(), { type: 'state', from: myPeerId, state: compactState(localState) });
      }
    }

    const alpha = Math.min(1, dt * 12);
    const localBiome = localWorldMeta.biomeId;

    for (const entry of remotePlayers.values()) {
      const st = entry.state;
      const sameBiome = entry.hasTarget && st.biomeId === localBiome;

      entry.avatar.group.visible = sameBiome;
      entry.car.carGroup.visible = sameBiome;
      entry.drone.group.visible = sameBiome && !!st.droneActive;

      if (!sameBiome) continue;

      _tmpPos.set(st.x, st.y, st.z);
      _tmpCarPos.set(st.carX, st.carY, st.carZ);
      entry.renderPos.lerp(_tmpPos, alpha);
      entry.renderYaw = lerpAngle(entry.renderYaw, st.yaw, alpha);

      entry.renderCarPos.lerp(_tmpCarPos, alpha);
      entry.renderCarYaw = lerpAngle(entry.renderCarYaw, st.carYaw, alpha);

      entry.car.carGroup.position.copy(entry.renderCarPos);
      entry.car.carGroup.rotation.set(0, entry.renderCarYaw, 0);
      entry.car.setHeadlights(!!st.carLights);

      if (st.driving) {
        _tmpSeat.set(
          entry.vehicleId === 'buggy' ? -0.38 : -0.44,
          entry.vehicleId === 'buggy' ? 0.16 : entry.vehicleId === 'van' ? 0.12 : 0.04,
          entry.vehicleId === 'van' ? 1.35 : entry.vehicleId === 'buggy' ? -0.18 : 0.14
        );
        _tmpSeat.applyAxisAngle(_yAxis, entry.renderCarYaw);
        entry.avatar.group.scale.setScalar(0.84);
        entry.avatar.group.position.copy(entry.renderCarPos).add(_tmpSeat);
        entry.avatar.group.rotation.set(0, entry.renderCarYaw, 0);
        entry.avatar.animate(dt, elapsed, { seated: true });
      } else {
        entry.avatar.group.scale.setScalar(1.0);
        entry.avatar.group.position.copy(entry.renderPos);
        entry.avatar.group.rotation.set(0, entry.renderYaw, 0);
        entry.avatar.animate(dt, elapsed, {
          moving: !!st.moving,
          sprinting: !!st.sprinting,
          sneaking: !!st.sneaking,
          seated: false,
        });
      }

      if (st.droneActive) {
        _tmpDronePos.set(st.droneX, st.droneY, st.droneZ);
        entry.renderDronePos.lerp(_tmpDronePos, alpha);
        entry.renderDroneYaw = lerpAngle(entry.renderDroneYaw, st.droneYaw, alpha);
        entry.drone.group.position.copy(entry.renderDronePos);
        entry.drone.group.rotation.set(0, entry.renderDroneYaw, 0);
        for (const r of entry.drone.rotors) r.rotation.y += dt * 36;
      }
    }
  }

  window.addEventListener('beforeunload', () => cleanupRelay(true));

  return {
    hostRoom,
    joinRoom,
    leaveRoom,
    setLocalIdentity,
    setLocalWorldMeta,
    sendChat,
    broadcastPhoto,
    update,
    get role() { return role; },
    get roomCode() { return roomCode; },
    get playerCount() { return role === 'offline' ? 1 : remotePlayers.size + 1; },
  };
}
