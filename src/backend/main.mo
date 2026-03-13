import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  type DonationPledge = {
    donorName : Text;
    amount : Nat;
    message : Text;
  };

  module DonationPledge {
    public func compare(pledge1 : DonationPledge, pledge2 : DonationPledge) : Order.Order {
      Text.compare(pledge1.donorName, pledge2.donorName);
    };
  };

  let donationPledges = Map.empty<Nat, DonationPledge>();
  var counter = 0;

  public shared ({ caller }) func submitDonationPledge(donorName : Text, amount : Nat, message : Text) : async () {
    counter += 1;
    let donationPledge : DonationPledge = {
      donorName;
      amount;
      message;
    };
    donationPledges.add(counter, donationPledge);
  };

  public query ({ caller }) func getTotalPledgeCount() : async Nat {
    donationPledges.size();
  };
};
