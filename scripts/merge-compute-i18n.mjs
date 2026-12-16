import fs from "fs";
import path from "path";

const locales = ["en", "ar", "de", "es"];
const computeBlock = {
  compute: {
    status: {
      running: "Running",
      stopped: "Stopped",
      provisioning: "Provisioning",
      failed: "Failed",
      starting: "Starting",
      stopping: "Stopping",
      restarting: "Restarting",
      deleting: "Deleting",
    },
    capacityType: {
      ON_DEMAND: "On-Demand Capacity",
      PREEMPTIBLE: "Preemptible Capacity",
      CAPACITY_RESERVATION: "Capacity Reservation",
      AFFINITY: "Affinity",
    },
    listing: {
      title: "Compute Instances",
      subtitle:
        "Create and manage GPU-powered virtual machines and bare-metal compute resources.",
      create: "Create Instance",
      searchPlaceholder: "Search by instance name or ID...",
      stats: {
        total: "Total Instances",
        running: "Running Instances",
        stopped: "Stopped Instances",
        gpus: "Allocated GPUs",
      },
      columns: {
        name: "Instance Name",
        shape: "Shape",
        gpu: "GPU Configuration",
        cpuMemory: "CPU / Memory",
        compartment: "Compartment",
        status: "Status",
        privateIp: "Private IP",
        created: "Created At",
        actions: "Actions",
      },
      empty: {
        title: "No compute instances",
        description: "Create your first compute instance to get started.",
      },
      noResults: "No instances match your filters.",
    },
    maintenance: {
      title: "Instance Maintenance",
      subtitle: "Review and update supported settings for existing compute instances.",
      manage: "Manage Configuration",
      shapeLocked: "Shape cannot be changed through Instance Maintenance.",
      bootLocked: "Boot volume size cannot be changed through Instance Maintenance.",
      reviewTitle: "Review Changes",
      save: "Save Changes",
      discard: "Discard Changes",
    },
    configurations: {
      title: "Instance Configurations",
      subtitle: "Save reusable compute configurations for faster instance creation.",
      create: "Create Configuration",
      fromConfig: "Create Instance from Configuration",
    },
    wizard: {
      steps: {
        basic: "Basic Information",
        shape: "Shape & Capacity",
        networking: "Networking & Access",
        storage: "Storage & File Shares",
        review: "Review & Create",
      },
      platformImage: "Standard GPU Image — Managed by Platform",
      platformImageNote: "All Compute instances use the platform-approved image.",
      confidentialComputing: "Confidential Computing — Enforced",
      changeShape: "Change Shape",
      selectShape: "Select Compute Shape",
      addFileShare: "Add File Share",
      attachNfs: "Attach NFS File Share",
      createInstance: "Create Instance",
      errors: {
        nameRequired: "Instance name is required.",
        nameTaken: "An instance with this name already exists.",
        compartmentRequired: "Select a compartment.",
        shapeRequired: "Select a compute shape.",
        reservationRequired: "Select an eligible capacity reservation.",
        reservationShapeMismatch: "Reservation does not match the selected shape.",
        vpcRequired: "Select a virtual network.",
        subnetRequired: "Select a subnet.",
        sshKeyRequired: "Select an SSH public key.",
        sshKeyWarning: "Without an SSH key, shell access may be unavailable.",
      },
    },
    provisioning: {
      title: "Provisioning compute instance",
      stages: {
        validate: "Validate Configuration",
        capacity: "Check Capacity and Placement",
        allocate: "Allocate Compute",
        networking: "Configure Networking",
        boot_volume: "Prepare Boot Volume",
        nfs_mounts: "Configure Requested NFS Mounts",
        initialize: "Initialize Instance",
        ready: "Confirm Readiness",
      },
    },
    details: {
      tabs: {
        overview: "Overview",
        networking: "Networking",
        storage: "Storage & File Shares",
        access: "Access",
        monitoring: "Monitoring",
        activity: "Activity",
      },
    },
  },
};

const sidebarKeys = {
  compute: "Compute",
  computeInstances: "Instances",
  computeMaintenance: "Instance Maintenance",
  computeConfigurations: "Instance Configurations",
};

for (const locale of locales) {
  const file = path.join("src", "messages", `${locale}.json`);
  const raw = fs.readFileSync(file, "utf8");
  const data = JSON.parse(raw);
  data.compute = computeBlock.compute;
  Object.assign(data.sidebar.items, sidebarKeys);
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  console.log(`Updated ${file}`);
}