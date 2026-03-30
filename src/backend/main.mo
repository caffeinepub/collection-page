import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type UserProfile = { name : Text };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type ProjectId = Nat;
  type BrandId = Nat;
  type ClientId = Nat;
  type GalleryId = Nat;

  type LegacyProject = {
    id : ProjectId;
    title : Text;
    description : Text;
    images : [Storage.ExternalBlob];
    services : [Nat];
    client : ClientId;
    brand : BrandId;
    completed : Bool;
    is_featured : Bool;
  };

  type LegacyBrand = {
    id : BrandId;
    name : Text;
    logo : Storage.ExternalBlob;
    website : Text;
  };

  type LegacyClient = {
    id : ClientId;
    name : Text;
    website : Text;
    testimonial : ?Text;
  };

  type LegacyGalleryImage = {
    id : GalleryId;
    title : Text;
    description : Text;
    image : Storage.ExternalBlob;
    project : ProjectId;
    brand : BrandId;
  };

  type OldCollectionItem = {
    id : Nat;
    name : Text;
    imageUrl : Text;
    description : Text;
    order : Nat;
  };

  type CollectionItemV2 = {
    id : Nat;
    name : Text;
    mobile : Text;
    collectionDay : Text;
    imageUrl : Text;
    description : Text;
    order : Nat;
  };

  type ServiceId = Nat;

  public type Service = {
    id : ServiceId;
    name : Text;
    description : Text;
    price : Text;
    order : Nat;
  };

  public type CollectionItem = {
    id : Nat;
    name : Text;
    mobile : Text;
    collectionDay : Text;
    amount : Text;
    imageUrl : Text;
    description : Text;
    order : Nat;
  };

  module Service {
    public func compareByOrder(s1 : Service, s2 : Service) : Order.Order {
      Nat.compare(s1.order, s2.order);
    };
  };

  module CollectionItem {
    public func compareByOrder(c1 : CollectionItem, c2 : CollectionItem) : Order.Order {
      Nat.compare(c1.order, c2.order);
    };
  };

  let projects = Map.empty<ProjectId, LegacyProject>();
  var nextProjectId = 1;
  let brands = Map.empty<BrandId, LegacyBrand>();
  var nextBrandId = 1;
  let clients = Map.empty<ClientId, LegacyClient>();
  var nextClientId = 1;
  let galleryImages = Map.empty<GalleryId, LegacyGalleryImage>();
  var nextGalleryId = 1;

  let collectionItems = Map.empty<Nat, OldCollectionItem>();
  let collectionItemsV2 = Map.empty<Nat, CollectionItemV2>();

  let services = Map.empty<ServiceId, Service>();
  stable var nextServiceId = 1;

  let collectionItemsV3 = Map.empty<Nat, CollectionItem>();
  stable var nextCollectionId = 1;

  stable var initialized = false;
  stable var migrated = false;
  stable var migratedV3 = false;

  system func postupgrade() {
    if (not migrated) {
      for ((k, v) in collectionItems.entries()) {
        collectionItemsV2.add(k, { id = v.id; name = v.name; mobile = ""; collectionDay = ""; imageUrl = v.imageUrl; description = v.description; order = v.order });
      };
      migrated := true;
    };
    if (not migratedV3) {
      for ((k, v) in collectionItemsV2.entries()) {
        collectionItemsV3.add(k, { id = v.id; name = v.name; mobile = v.mobile; collectionDay = v.collectionDay; amount = ""; imageUrl = v.imageUrl; description = v.description; order = v.order });
        if (v.id >= nextCollectionId) { nextCollectionId := v.id + 1 };
      };
      migratedV3 := true;
    };
  };

  func initializeSampleData() {
    if (not initialized) {
      services.add(1, { id = 1; name = "Web Development"; description = "Custom website design and development"; price = "$2,000"; order = 1 });
      services.add(2, { id = 2; name = "Mobile App Development"; description = "iOS and Android app development"; price = "$5,000"; order = 2 });
      services.add(3, { id = 3; name = "Consulting"; description = "Technical consulting and strategy"; price = "$150/hour"; order = 3 });
      nextServiceId := 4;
      nextCollectionId := 1;
      initialized := true;
    };
  };

  initializeSampleData();

  func getServiceInternal(id : Nat) : Service {
    switch (services.get(id)) {
      case (null) { Runtime.trap("Service does not exist") };
      case (?s) { s };
    };
  };

  func getCollectionItemInternal(id : Nat) : CollectionItem {
    switch (collectionItemsV3.get(id)) {
      case (null) { Runtime.trap("Collection item does not exist") };
      case (?item) { item };
    };
  };

  public shared ({ caller }) func addService(service : Service) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add services");
    };
    let newId = nextServiceId;
    nextServiceId += 1;
    services.add(newId, { id = newId; name = service.name; description = service.description; price = service.price; order = service.order });
    newId;
  };

  public shared ({ caller }) func updateService(service : Service) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update services");
    };
    ignore getServiceInternal(service.id);
    services.add(service.id, service);
  };

  public shared ({ caller }) func deleteService(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete services");
    };
    ignore getServiceInternal(id);
    services.remove(id);
  };

  // Collection mutations open to all callers - access is gated at the frontend via email login
  public shared func addCollectionItem(item : CollectionItem) : async Nat {
    let newId = nextCollectionId;
    nextCollectionId += 1;
    collectionItemsV3.add(newId, { id = newId; name = item.name; mobile = item.mobile; collectionDay = item.collectionDay; amount = item.amount; imageUrl = item.imageUrl; description = item.description; order = newId });
    newId;
  };

  public shared func updateCollectionItem(item : CollectionItem) : async () {
    ignore getCollectionItemInternal(item.id);
    collectionItemsV3.add(item.id, item);
  };

  public shared func deleteCollectionItem(id : Nat) : async () {
    ignore getCollectionItemInternal(id);
    collectionItemsV3.remove(id);
  };

  public query func getServices() : async [Service] {
    services.values().toArray().sort(Service.compareByOrder);
  };

  public query func getCollectionItems() : async [CollectionItem] {
    collectionItemsV3.values().toArray().sort(CollectionItem.compareByOrder);
  };
};
